
// ===============================
// 1. Get HTML Elements
// ===============================

const movieForm = document.getElementById("movieForm");

const titleInput = document.getElementById("title");
const genreInput = document.getElementById("genre");
const yearInput = document.getElementById("year");
const ratingInput = document.getElementById("rating");

const moviesContainer = document.getElementById("moviesContainer");

const searchInput = document.getElementById("searchInput");
const filterGenre = document.getElementById("filterGenre");
const sortMovies = document.getElementById("sortMovies");

const totalMovies = document.getElementById("totalMovies");
const watchedMovies = document.getElementById("watchedMovies");
const averageRating = document.getElementById("averageRating");

const emptyMessage = document.getElementById("emptyMessage");
const randomBtn = document.getElementById("randomBtn");
const randomResult = document.getElementById("randomResult");


// ===============================
// 2. Load Movies from LocalStorage
// ===============================

let movies = [];

try {
    const savedMovies = JSON.parse(
        localStorage.getItem("movies")
    );

    movies = Array.isArray(savedMovies) ? savedMovies : [];
} catch (error) {
    movies = [];
}


// ===============================
// 3. Save Movies
// ===============================

function saveMovies() {
    localStorage.setItem("movies", JSON.stringify(movies));
}


// ===============================
// 4. Validation
// ===============================

function validateForm() {

    let valid = true;

    const title = titleInput.value.trim();
    const genre = genreInput.value;
    const year = Number(yearInput.value);
    const rating = ratingInput.value;

    const currentYear = new Date().getFullYear();

    // Clear previous errors
    document.querySelectorAll(".error").forEach(error => {
        error.textContent = "";
    });

    // Validate title
    if (title.length < 2) {

        document.getElementById("titleError").textContent =
            "Title must contain at least 2 characters.";

        valid = false;

    } else {

        const duplicate = movies.some(movie =>
            movie.title.toLowerCase() === title.toLowerCase()
        );

        if (duplicate) {
            document.getElementById("titleError").textContent =
                "This movie already exists.";

            valid = false;
        }
    }

    // Validate genre
    if (!genre) {
        document.getElementById("genreError").textContent =
            "Please choose a genre.";

        valid = false;
    }

    // Validate year
    if (
        yearInput.value.trim() === "" ||
        !Number.isInteger(year) ||
        year < 1900 ||
        year > currentYear
    ) {
        document.getElementById("yearError").textContent =
            `Year must be between 1900 and ${currentYear}.`;

        valid = false;
    }

    // Validate rating
    if (!rating) {
        document.getElementById("ratingError").textContent =
            "Please choose a rating.";

        valid = false;
    }

    return valid;
}


// ===============================
// 5. Add Movie
// ===============================

movieForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (!validateForm()) {
        return;
    }

    const newMovie = {
        id: Date.now() + Math.random(),
        title: titleInput.value.trim(),
        genre: genreInput.value,
        year: Number(yearInput.value),
        rating: Number(ratingInput.value),
        watched: false
    };

    movies.push(newMovie);

    saveMovies();

    movieForm.reset();

    randomResult.textContent = "";

    renderMovies();

});


// ===============================
// 6. Update Statistics
// ===============================

function updateStatistics() {

    const total = movies.length;

    const watched = movies.filter(movie =>
        movie.watched
    ).length;

    const average = total > 0
        ? movies.reduce((sum, movie) =>
            sum + movie.rating, 0
        ) / total
        : 0;

    totalMovies.textContent = total;

    watchedMovies.textContent = watched;

    averageRating.textContent = average.toFixed(1) + " ⭐";
}


// ===============================
// 7. Create Movie Card
// ===============================

function createMovieCard(movie) {

    const col = document.createElement("div");
    col.className = "col-md-6 col-lg-4";

    const card = document.createElement("div");
    card.className = "movie-card";

    const title = document.createElement("h5");
    title.textContent = movie.title;

    const genre = document.createElement("span");
    genre.className = "genre";
    genre.textContent = movie.genre;

    const year = document.createElement("p");
    year.className = "mt-3 mb-1";
    year.textContent = "📅 Year: " + movie.year;

    const rating = document.createElement("p");
    rating.className = "rating";
    rating.textContent = "⭐".repeat(movie.rating) +
        " (" + movie.rating + "/5)";

    const status = document.createElement("p");
    status.className = movie.watched
        ? "watched-label"
        : "not-watched-label";

    status.textContent = movie.watched
        ? "✓ Watched"
        : "○ Not Watched";

    // Watched Button
    const watchButton = document.createElement("button");

    watchButton.className = movie.watched
        ? "btn btn-outline-secondary btn-sm me-2 mb-2"
        : "btn btn-success btn-sm me-2 mb-2";

    watchButton.textContent = movie.watched
        ? "Mark as Not Watched"
        : "Mark as Watched";

    watchButton.addEventListener("click", function() {

        movie.watched = !movie.watched;

        saveMovies();
        renderMovies();

    });

    // Delete Button
    const deleteButton = document.createElement("button");

    deleteButton.className = "btn btn-danger btn-sm mb-2";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", function() {

        const confirmDelete = confirm(
            `Are you sure you want to delete "${movie.title}"?`
        );

        if (confirmDelete) {

            movies = movies.filter(item =>
                item.id !== movie.id
            );

            saveMovies();
            renderMovies();
        }

    });

    card.append(
        title,
        genre,
        year,
        rating,
        status,
        watchButton,
        deleteButton
    );

    col.appendChild(card);

    return col;
}


// ===============================
// 8. Search, Filter and Sort
// ===============================

function getFilteredMovies() {

    let result = [...movies];

    // Search by title
    const searchText = searchInput.value
        .trim()
        .toLowerCase();

    if (searchText) {

        result = result.filter(movie =>
            movie.title.toLowerCase().includes(searchText)
        );
    }

    // Filter by genre
    const selectedGenre = filterGenre.value;

    if (selectedGenre) {

        result = result.filter(movie =>
            movie.genre === selectedGenre
        );
    }

    // Sort movies
    if (sortMovies.value === "rating") {

        result.sort((a, b) =>
            b.rating - a.rating
        );

    } else if (sortMovies.value === "year") {

        result.sort((a, b) =>
            b.year - a.year
        );
    }

    return result;
}


// ===============================
// 9. Render Movies
// ===============================

function renderMovies() {

    moviesContainer.replaceChildren();

    const filteredMovies = getFilteredMovies();

    filteredMovies.forEach(movie => {

        const movieCard = createMovieCard(movie);

        moviesContainer.appendChild(movieCard);

    });

    emptyMessage.style.display =
        filteredMovies.length === 0 ? "block" : "none";

    if (movies.length === 0) {
        emptyMessage.textContent =
            "No movies yet. Add your first movie!";
    } else {
        emptyMessage.textContent =
            "No movies found. Try another search or filter.";
    }

    updateStatistics();
}


// ===============================
// 10. Search Events
// ===============================

searchInput.addEventListener("input", renderMovies);

filterGenre.addEventListener("change", renderMovies);

sortMovies.addEventListener("change", renderMovies);


// ===============================
// 11. Random Movie
// ===============================

randomBtn.addEventListener("click", function() {

    if (movies.length === 0) {

        randomResult.textContent =
            "Please add some movies first!";

        return;
    }

    const movie =
        movies[Math.floor(Math.random() * movies.length)];

    randomResult.textContent =
        "🎬 Tonight you should watch: " + movie.title;

});


// ===============================
// 12. Initial Render
// ===============================

renderMovies();
