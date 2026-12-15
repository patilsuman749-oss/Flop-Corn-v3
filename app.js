import {
    auth,
    db,
    signOut,
    onAuthStateChanged
} from "./firebase.js";

import {  
    collection,
    onSnapshot,
    query,
    where,
    doc,
    getDoc,
    getDocs,
    setDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

import {
    createCollection,
    deleteCollection,
    updateCollectionMeta,
    listenUserCollections,
    collectionMoviesArray,
    removeMovieFromCollection,
    renderCollectionCardHTML,
    escapeHtml,
    POSTER_IMAGE_URL
} from "./collections.js";

import { isAdminEmail } from "./admin-config.js";

/* =========================================
   FLOP CORN 🍿
   PART 3 — COMPLETE APP.JS
========================================= */


/* ---------- TMDB SETTINGS ---------- */

const API_KEY =  "dd2ac99e60038c2254b111f850b49461";

const BASE_URL = "https://flop-corn-tmdb.patilsuman749.workers.dev";

const IMAGE_URL = "https://image.tmdb.org/t/p/w500";


/* ---------- HTML ELEMENTS ---------- */

const trendingMovies =
    document.getElementById("trendingMovies");

const newMovies =
    document.getElementById("newMovies");

    const bollywoodMovies =
    document.getElementById("bollywoodMovies");

    const southIndianMovies =
    document.getElementById("southIndianMovies");

const openSearch =
    document.getElementById("openSearch");

const closeSearch =
    document.getElementById("closeSearch");

const searchOverlay =
    document.getElementById("searchOverlay");

const movieSearchInput =
    document.getElementById("movieSearchInput");

const searchResults =
    document.getElementById("searchResults");

const quickSearchPanel =
    document.getElementById("quickSearchPanel");

const popularChips =
    document.getElementById("popularChips");

const recentList =
    document.getElementById("recentList");

const trendingQuickList =
    document.getElementById("trendingQuickList");

const clearSearchInput =
    document.getElementById("clearSearchInput");

const runSearchButton =
    document.getElementById("runSearchButton");

const viewAllTrendingLink =
    document.getElementById("viewAllTrendingLink");

const mobileMenuButton =
    document.getElementById("mobileMenuButton");

const mobileMenu =
    document.getElementById("mobileMenu");


/* ---------- MOVIE GENRES ---------- */

const genres = {

    28: "Action",

    12: "Adventure",

    16: "Animation",

    35: "Comedy",

    80: "Crime",

    99: "Documentary",

    18: "Drama",

    10751: "Family",

    14: "Fantasy",

    36: "History",

    27: "Horror",

    10402: "Music",

    9648: "Mystery",

    10749: "Romance",

    878: "Sci-Fi",

    53: "Thriller",

    10752: "War"

};


/* =========================================
   BLOCKED MOVIES (removed from Flop Corn)
   Add a TMDB movie ID here to hide it from
   every section on the site.
========================================= */

const BLOCKED_MOVIE_IDS = new Set([
    1141868 // "Tante Siska" (2023) — mislabeled/inappropriate content
]);


/* =========================================
   GET MOVIES FROM TMDB
========================================= */

async function getMovies(
    endpoint,
    movieContainer
) {

    try {

        const movieURL =

            `${BASE_URL}${endpoint}` +

        `${endpoint.includes("?") ? "&" : "?"}api_key=${API_KEY}` +

            `&language=en-US` +

            `&page=1`;


        const response =

            await fetch(movieURL);


        if (!response.ok) {

            throw new Error(

                "TMDB request failed"

            );

        }


        const movieData =

            await response.json();


        const filteredResults =

            movieData.results.filter(
                (movie) =>
                    !BLOCKED_MOVIE_IDS.has(movie.id)
            );


        displayMovies(

            filteredResults.slice(
                0,
                10
            ),

            movieContainer

        );

    }


    catch (error) {

        console.error(

            "Movie loading error:",

            error

        );


        movieContainer.innerHTML = `

            <div class="movie-error">

                <i class="fa-solid fa-triangle-exclamation"></i>

                <h3>

                    Movies could not load

                </h3>

                <p>

                    Check your TMDB API key
                    and internet connection.

                </p>

            </div>

        `;

    }

}


/* =========================================
   CREATE MOVIE CARDS
========================================= */

function displayMovies(
    movies,
    movieContainer
) {

    movieContainer.innerHTML = "";


    const moviesWithPosters =

        movies.filter(

            movie => movie.poster_path

        );


    moviesWithPosters.forEach(

        function (movie) {


            const movieYear =

                movie.release_date

                ?

                movie.release_date.substring(
                    0,
                    4
                )

                :

                "Coming Soon";


            const movieGenre =

                movie.genre_ids

                &&

                movie.genre_ids.length > 0

                ?

                genres[
                    movie.genre_ids[0]
                ]

                ||

                "Movie"

                :

                "Movie";


            const movieRating =

                movie.vote_average

                ?

                movie.vote_average.toFixed(
                    1
                )

                :

                "N/A";


            const movieCard =

                document.createElement(

                    "article"

                );


            movieCard.className =

                "movie-card";


            movieCard.innerHTML = `

                <div class="movie-poster">

                    <img

                        src="${escapeHtml(`${IMAGE_URL}${movie.poster_path || ""}`)}"

                        alt="${escapeHtml(movie.title)} movie poster"

                        loading="lazy"
                        decoding="async"

                        onerror="this.onerror=null;this.src='assets/images/flopcorn-logo.png'"

                    >


                    <div class="movie-rating">

                        <i class="fa-solid fa-star"></i>

                        ${movieRating}

                    </div>


                    <div class="poster-overlay">

                        <div class="poster-play-button">

                            <i class="fa-solid fa-arrow-right"></i>

                        </div>

                    </div>

                </div>


                <div class="movie-info">

                    <h3>

                        ${escapeHtml(movie.title)}

                    </h3>


                    <div class="movie-details">

                        <span>

                            ${movieYear}

                        </span>


                        <span class="movie-genre">

                            ${movieGenre}

                        </span>

                    </div>

                </div>

            `;


            movieCard.addEventListener(

                "click",

                function () {

                    openMoviePage(

                        movie.id

                    );

                }

            );


            movieContainer.appendChild(

                movieCard

            );

        }

    );

}


/* =========================================
   OPEN INDIVIDUAL MOVIE PAGE
========================================= */

function openMoviePage(
    movieId
) {

    window.location.href =

        `movie.html?id=${movieId}`;

}


/* =========================================
   SEARCH: CONSTANTS + STATE
========================================= */

const POPULAR_SEARCH_TERMS = [
    "Avengers",
    "Interstellar",
    "Jawan",
    "Oppenheimer",
    "KGF Chapter 2",
    "Leo",
    "Dune",
    "3 Idiots"
];

const RECENT_SEARCH_STORAGE_KEY = "flopcorn_recent_searches";
const MAX_RECENT_SEARCHES = 6;

let trendingQuickCache = null;
let searchTimer;


/* =========================================
   FLOP CORN USER RATINGS (for search cards)
========================================= */

const flopcornRatingsByMovieId = {};

const topRatedMovies =
    document.getElementById("topRatedMovies");

const topRoastedMovies =
    document.getElementById("topRoastedMovies");

const homepageReviews =
    document.getElementById("homepageReviews");

// Keep the newest snapshot so the owner-delete buttons can be re-rendered
// when Firebase restores the signed-in user after the first render.
let latestHomepageReviewDocuments = [];
let latestHomepageReviewerPhotos = new Map();

/*
 * Legacy reviews (saved before movieTitle / moviePoster were stored)
 * still need a title and poster so the homepage cards match the movie
 * pages. Resolve them from TMDB and cache the result so repeat visits
 * do not hit the network again.
 */
const MOVIE_META_STORAGE_KEY = "flopcorn_movie_meta_v1";

const movieMetaCache = new Map();

try {

    const storedMovieMeta = JSON.parse(
        localStorage.getItem(MOVIE_META_STORAGE_KEY) || "{}"
    );

    Object.entries(storedMovieMeta).forEach(([id, meta]) => {
        movieMetaCache.set(String(id), meta);
    });

} catch (error) {

    console.warn("Movie metadata cache could not load:", error);

}

function persistMovieMetaCache() {

    try {

        const serializable = {};

        movieMetaCache.forEach((meta, id) => {
            serializable[id] = meta;
        });

        localStorage.setItem(
            MOVIE_META_STORAGE_KEY,
            JSON.stringify(serializable)
        );

    } catch (error) {

        console.warn("Movie metadata cache could not save:", error);

    }

}

async function getMovieMeta(movieId) {

    const cacheKey = String(movieId);

    if (!cacheKey || cacheKey === "undefined") {
        return { title: "", poster: "" };
    }

    if (movieMetaCache.has(cacheKey)) {
        return movieMetaCache.get(cacheKey);
    }

    const meta = {
        title: "",
        poster: ""
    };

    try {

        const response = await fetch(
            `${BASE_URL}/movie/${encodeURIComponent(cacheKey)}?api_key=${API_KEY}`
        );

        if (response.ok) {

            const movie = await response.json();

            meta.title = movie.title || movie.original_title || "";
            meta.poster = movie.poster_path || "";

        }

    } catch (error) {

        console.warn(
            "Movie details could not load for review:",
            cacheKey,
            error
        );

    }

    // Cache only successful lookups so a temporary network failure is
    // retried next time instead of showing "Untitled movie" forever.
    if (meta.title) {
        movieMetaCache.set(cacheKey, meta);
        persistMovieMetaCache();
    }

    return meta;

}

/*
 * All homepage widgets use the same reviews snapshot. Previously three
 * independent full-collection listeners downloaded the same documents
 * and recomputed the same totals.
 */
onSnapshot(
    collection(db, "reviews"),
    async (snapshot) => {

        for (const key in flopcornRatingsByMovieId) {
            delete flopcornRatingsByMovieId[key];
        }

        const totals = {};
        const movieRatings = {};

        let overallRatingTotal = 0;
        let overallReviewCount = 0;

        // Retried submits left duplicate reviews behind. Count only the
        // newest review from each user for each movie so ratings and totals
        // are not inflated.
        const newestReviewByMovieAndUser = new Map();

        // A reviewer may have old reviews without a photo and newer ones
        // with one. Remember any Google photo seen in the snapshot so the
        // homepage preview can reuse it (no extra reads needed).
        const reviewerPhotos = new Map();

        snapshot.docs
            .slice()
            .sort((a, b) => {
                const aCreated = a.data().createdAt;
                const bCreated = b.data().createdAt;

                return (bCreated?.toMillis?.() || 0) -
                    (aCreated?.toMillis?.() || 0);
            })
            .forEach((reviewDocument) => {
                const review = reviewDocument.data();

                if (review.userId && review.userPhoto &&
                    !reviewerPhotos.has(review.userId)) {
                    reviewerPhotos.set(review.userId, review.userPhoto);
                }

                const reviewerKey =
                    review.userId ||
                    review.userEmail ||
                    reviewDocument.id;
                const reviewKey =
                    `${String(review.movieId)}|${reviewerKey}`;

                if (!newestReviewByMovieAndUser.has(reviewKey)) {
                    newestReviewByMovieAndUser.set(
                        reviewKey,
                        reviewDocument
                    );
                }
            });

        // Every kept review is reused by the homepage review preview.
        const communityReviews = [];

        newestReviewByMovieAndUser.forEach((reviewDocument) => {

            const review = reviewDocument.data();

            const ratingValue = Number(review.rating);

            if (!review.movieId || !Number.isFinite(ratingValue) || ratingValue <= 0) {
                return;
            }

            overallRatingTotal += ratingValue;
            overallReviewCount++;

            communityReviews.push(reviewDocument);

            if (!totals[review.movieId]) {
                totals[review.movieId] = {
                    total: 0,
                    count: 0
                };
            }

            totals[review.movieId].total += ratingValue;
            totals[review.movieId].count++;

            // Older reviews do not store movieTitle / moviePoster, so the
            // entry is created for every review and filled in from TMDB
            // below. Previously these reviews were skipped, which made the
            // homepage counts disagree with the movie pages.
            if (!movieRatings[review.movieId]) {
                movieRatings[review.movieId] = {
                    id: review.movieId,
                    title: review.movieTitle ? String(review.movieTitle) : "",
                    poster: review.moviePoster || "",
                    totalRating: 0,
                    reviewCount: 0
                };
            }

            movieRatings[review.movieId].totalRating += ratingValue;
            movieRatings[review.movieId].reviewCount++;

        });

        for (const movieId in totals) {
            flopcornRatingsByMovieId[movieId] = {
                averageRating:
                    totals[movieId].total / totals[movieId].count,
                reviewCount: totals[movieId].count
            };
        }

        updateHomepageMeter(overallRatingTotal, overallReviewCount);

        const rankedMovies = Object.values(movieRatings).map((movie) => {
            movie.averageRating = movie.totalRating / movie.reviewCount;
            return movie;
        });

        const sortedTopRated = [...rankedMovies]
            .sort((a, b) =>
                b.averageRating - a.averageRating ||
                b.reviewCount - a.reviewCount
            )
            .slice(0, 10);

        const sortedTopRoasted = [...rankedMovies]
            .sort((a, b) =>
                a.averageRating - b.averageRating ||
                b.reviewCount - a.reviewCount
            )
            .slice(0, 10);

        // Fill in the title/poster for legacy reviews before rendering, so
        // every card shows the real movie instead of "Movie #id".
        const moviesNeedingMeta = [...sortedTopRated, ...sortedTopRoasted]
            .filter((movie, index, array) =>
                array.findIndex((other) =>
                    String(other.id) === String(movie.id)
                ) === index
            )
            .filter((movie) => !movie.title || !movie.poster);

        await Promise.all(
            moviesNeedingMeta.map(async (movie) => {

                const meta = await getMovieMeta(movie.id);

                if (!movie.title) {
                    movie.title = meta.title || `Movie #${movie.id}`;
                }

                if (!movie.poster) {
                    movie.poster = meta.poster || "";
                }

            })
        );

        if (topRatedMovies) {
            displayTopRatedMovies(sortedTopRated);
        }

        if (topRoastedMovies) {
            displayTopRoastedMovies(sortedTopRoasted);
        }

        latestHomepageReviewDocuments = communityReviews;
        latestHomepageReviewerPhotos = reviewerPhotos;

        await renderHomepageReviews(communityReviews, reviewerPhotos);

    },
    (error) => {
        console.error("Flop Corn reviews error:", error);

        [topRatedMovies, topRoastedMovies].forEach((container) => {
            if (container) {
                container.innerHTML = `
                    <p class="search-message">
                        Movie ratings could not load.
                    </p>
                `;
            }
        });

    }
);


function updateHomepageMeter(totalRating, reviewCount) {

    const meterScore = document.getElementById("meterScore");
    const meterFill = document.getElementById("meterFill");
    const meterVerdict = document.getElementById("meterVerdict");

    if (!meterScore || !meterFill || !meterVerdict) {
        return;
    }

    if (reviewCount === 0) {
        meterScore.textContent = "0.0";
        meterFill.style.width = "0%";
        meterVerdict.textContent = "No reviews yet";
        return;
    }

    const average = totalRating / reviewCount;

    meterScore.textContent = average.toFixed(1);
    meterFill.style.width = `${average * 10}%`;
    meterVerdict.textContent =
        average >= 7
            ? "🔥 GO FOR IT"
            : average >= 5
                ? "🍿 TIMEPASS"
                : "❌ SKIP IT";

}


/* =========================================
   HOMEPAGE COMMUNITY REVIEW PREVIEW 🍿
========================================= */

function formatReviewTime(timestamp) {

    const millis =
        timestamp?.toMillis?.() ||
        (timestamp?.seconds ? timestamp.seconds * 1000 : 0);

    if (!millis) return "Recently";

    const minutes = Math.floor((Date.now() - millis) / 60000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);

    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);

    if (days < 30) return `${days}d ago`;

    const months = Math.floor(days / 30);

    if (months < 12) return `${months}mo ago`;

    return `${Math.floor(months / 12)}y ago`;

}

function renderReviewStars(rating) {

    const score = Math.max(0, Math.min(10, Number(rating) || 0)) / 2;

    let stars = "";

    for (let index = 1; index <= 5; index++) {

        if (score >= index) {
            stars += '<i class="fa-solid fa-star"></i>';
        } else if (score >= index - 0.5) {
            stars += '<i class="fa-solid fa-star-half-stroke"></i>';
        } else {
            stars += '<i class="fa-regular fa-star"></i>';
        }

    }

    return stars;

}

function bindHomepageReviewImages(container) {

    if (!container) return;

    container.querySelectorAll("img[data-fallback]").forEach((image) => {

        const useFallback = () => {
            const fallback = image.dataset.fallback;
            image.dataset.fallback = "";
            if (fallback) image.src = fallback;
        };

        if (image.complete && image.naturalWidth === 0) {
            useFallback();
            return;
        }

        image.addEventListener("error", useFallback, { once: true });

    });

}

async function renderHomepageReviews(reviewDocuments, reviewerPhotos) {

    if (!homepageReviews) return;

    const latestReviews = reviewDocuments
        .slice()
        .sort((a, b) => {
            const aCreated = a.data().createdAt;
            const bCreated = b.data().createdAt;

            return (bCreated?.toMillis?.() || 0) -
                (aCreated?.toMillis?.() || 0);
        })
        .filter((reviewDocument) => {
            const review = reviewDocument.data();
            return String(review.review || "").trim().length > 0;
        })
        .slice(0, 3);

    if (latestReviews.length === 0) {

        homepageReviews.innerHTML = `
            <p class="homepage-reviews-message">
                No community reviews yet. Be the first to review! 🍿
            </p>
        `;

        return;

    }

    const cards = await Promise.all(
        latestReviews.map(async (reviewDocument) => {

            const review = reviewDocument.data();

            let movieTitle = review.movieTitle
                ? String(review.movieTitle)
                : "";

            if (!movieTitle) {
                const meta = await getMovieMeta(review.movieId);
                movieTitle = meta.title || "View movie";
            }

            const userName = String(review.userName || "Movie Fan");

            // Owner-only moderation. Firestore rules still enforce this;
            // the button is simply hidden from everyone else.
            const isAdmin = isAdminEmail(auth.currentUser?.email);

            // Google profile photos are saved with the review. For the
            // signed-in user, prefer the live Google photo so old reviews
            // saved without a photo still show the real avatar.
            const livePhoto =
                auth.currentUser &&
                review.userId === auth.currentUser.uid
                    ? auth.currentUser.photoURL
                    : "";

            const avatarUrl = review.userPhoto || livePhoto ||
                (review.userId && reviewerPhotos?.get(review.userId)) ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=1c1c1c&color=ffd21c`;

            const reviewUserId = escapeHtml(String(review.userId || ""));
            const movieUrl = `movie.html?id=${encodeURIComponent(String(review.movieId))}`;

            return `
                <article class="homepage-review-card" data-movie-url="${escapeHtml(movieUrl)}">

                    <div class="homepage-review-header">

                        <img
                            class="homepage-review-avatar"
                            src="${escapeHtml(avatarUrl)}"
                            data-fallback="assets/images/flopcorn-logo.png"
                            data-userid="${reviewUserId}"
                            alt="${escapeHtml(userName)} profile photo"
                            loading="lazy"
                        >

                        <div class="homepage-review-author">
                            <strong data-userid="${reviewUserId}">${escapeHtml(userName)}</strong>
                            <span>${formatReviewTime(review.createdAt)}</span>
                        </div>

                    </div>

                    <div class="homepage-review-stars">
                        ${renderReviewStars(review.rating)}
                        <span>${escapeHtml(String(review.rating))}/10</span>
                    </div>

                    <p class="homepage-review-text">${escapeHtml(String(review.review || "")).replace(/\n/g, "<br>")}</p>

                    <div class="homepage-review-footer">
                        <a class="homepage-review-movie" href="${escapeHtml(movieUrl)}">
                            <i class="fa-solid fa-film"></i>
                            ${escapeHtml(movieTitle)}
                            <i class="fa-solid fa-arrow-right"></i>
                        </a>

                        ${isAdmin ? `
                            <button
                                type="button"
                                class="homepage-review-delete"
                                data-review-id="${escapeHtml(reviewDocument.id)}"
                                data-reviewer="${escapeHtml(userName)}"
                                data-reviewer-id="${escapeHtml(String(review.userId || ""))}"
                                data-movie-id="${escapeHtml(String(review.movieId || ""))}"
                                title="Owner moderation: delete this review"
                            >
                                <i class="fa-solid fa-trash-can"></i>
                                Delete
                            </button>
                        ` : ""}
                    </div>

                </article>
            `;

        })
    );

    homepageReviews.innerHTML = cards.join("");

    bindHomepageReviewImages(homepageReviews);

}

/* =========================================
   HOMEPAGE REVIEWER PROFILE POPUP 👤
========================================= */

const reviewerProfileOverlay =
    document.getElementById("reviewerProfileOverlay");

const reviewerPhoto =
    document.getElementById("reviewerPhoto");

const reviewerName =
    document.getElementById("reviewerName");

const reviewerReviewCount =
    document.getElementById("reviewCount");

const reviewerAverageRating =
    document.getElementById("averageRating");

const reviewerRecentReviews =
    document.getElementById("recentReviews");

// Bumped every time the popup opens or closes so a slow lookup for a
// previously clicked reviewer cannot overwrite the newer popup.
let reviewerProfileRequest = 0;

function closeReviewerProfile() {

    reviewerProfileRequest++;
    reviewerProfileOverlay?.classList.remove("show");

}

async function openReviewerProfile(userId) {

    if (!reviewerProfileOverlay || !userId) return;

    const requestId = ++reviewerProfileRequest;

    reviewerProfileOverlay.classList.add("show");

    applyAvatar(reviewerPhoto, null);
    reviewerName.textContent = "Reviewer";
    reviewerReviewCount.textContent = "0";
    reviewerAverageRating.textContent = "0.0";
    reviewerRecentReviews.innerHTML = "Loading...";

    try {

        const snapshot = await getDocs(
            query(
                collection(db, "reviews"),
                where("userId", "==", userId)
            )
        );

        if (requestId !== reviewerProfileRequest) return;

        if (snapshot.empty) {
            reviewerRecentReviews.textContent = "No reviews yet.";
            return;
        }

        const newestByMovie = new Map();

        snapshot.docs
            .slice()
            .sort((a, b) => {
                const aCreated = a.data().createdAt;
                const bCreated = b.data().createdAt;

                return (bCreated?.toMillis?.() || 0) -
                    (aCreated?.toMillis?.() || 0);
            })
            .forEach((reviewDocument) => {
                const review = reviewDocument.data();
                const key = review.movieId
                    ? String(review.movieId)
                    : reviewDocument.id;

                if (!newestByMovie.has(key)) {
                    newestByMovie.set(key, review);
                }
            });

        const reviews = [...newestByMovie.values()];

        const photoUrl = reviews
            .map((review) => review.userPhoto)
            .find(Boolean) || "";

        const displayName = reviews
            .map((review) => review.userName)
            .find(Boolean) || "Reviewer";

        const ratings = reviews
            .map((review) => Number(review.rating))
            .filter((rating) => Number.isFinite(rating) && rating > 0);

        const average = ratings.length
            ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
            : 0;

        applyAvatar(reviewerPhoto, photoUrl);
        reviewerName.textContent = displayName;
        reviewerReviewCount.textContent = String(reviews.length);
        reviewerAverageRating.textContent = average.toFixed(1);

        const recentEntries = await Promise.all(
            reviews.slice(0, 5).map(async (review) => {

                let movieTitle = review.movieTitle
                    ? String(review.movieTitle)
                    : "";

                if (!movieTitle) {
                    const meta = await getMovieMeta(review.movieId);
                    movieTitle = meta.title || "Untitled movie";
                }

                return `<div>⭐ ${escapeHtml(String(review.rating))}/10<br><strong>${escapeHtml(movieTitle)}</strong></div>`;

            })
        );

        if (requestId !== reviewerProfileRequest) return;

        reviewerRecentReviews.innerHTML = recentEntries.join("");

    } catch (error) {

        if (requestId !== reviewerProfileRequest) return;

        console.error("Reviewer profile error:", error);
        reviewerRecentReviews.textContent = "Could not load reviews.";

    }

}

if (reviewerProfileOverlay) {

    document.getElementById("closeReviewerPopup")?.addEventListener(
        "click",
        closeReviewerProfile
    );

    reviewerProfileOverlay.addEventListener("click", (event) => {

        if (event.target === reviewerProfileOverlay) {
            closeReviewerProfile();
        }

    });

    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape") {
            closeReviewerProfile();
        }

    });

}

if (homepageReviews) {

    homepageReviews.addEventListener("click", async (event) => {

        const deleteButton = event.target.closest(
            ".homepage-review-delete"
        );

        if (deleteButton) {

            event.preventDefault();
            event.stopPropagation();

            if (!auth.currentUser ||
                !isAdminEmail(auth.currentUser.email)) {
                return;
            }

            const reviewId = deleteButton.dataset.reviewId;

            if (!reviewId) {
                return;
            }

            const reviewerName =
                deleteButton.dataset.reviewer || "this reviewer";

            if (!confirm(
                `Delete ${reviewerName}'s review? This cannot be undone. 🗑️`
            )) {
                return;
            }

            deleteButton.disabled = true;

            try {

                const reviewerId = deleteButton.dataset.reviewerId;
                const reviewMovieId = deleteButton.dataset.movieId;
                const reviewIdsToDelete = new Set([reviewId]);

                // Remove hidden duplicate copies too, so an older review
                // from the same person does not pop back onto the homepage.
                if (reviewerId) {
                    const userReviews = await getDocs(
                        query(
                            collection(db, "reviews"),
                            where("userId", "==", reviewerId)
                        )
                    );

                    userReviews.forEach((reviewDocument) => {
                        if (String(reviewDocument.data().movieId) ===
                            String(reviewMovieId)) {
                            reviewIdsToDelete.add(reviewDocument.id);
                        }
                    });
                }

                for (const id of reviewIdsToDelete) {
                    await deleteDoc(doc(db, "reviews", id));
                }

                // The reviews snapshot re-renders the list automatically.

            } catch (error) {

                console.error("Homepage review delete error:", error);
                deleteButton.disabled = false;

                alert(
                    error?.code === "permission-denied"
                        ? "Firestore blocked this owner delete. Apply the admin delete rule from firestore-rules-reviews-admin-delete-SNIPPET.txt."
                        : "Could not delete the review. Please try again."
                );

            }

            return;

        }

        const authorTarget = event.target.closest(
            ".homepage-review-author strong, .homepage-review-avatar"
        );

        if (authorTarget) {

            const userId = authorTarget.dataset.userid;

            if (userId) {
                event.preventDefault();
                event.stopPropagation();
                openReviewerProfile(userId);
                return;
            }

        }

        const card = event.target.closest(".homepage-review-card");

        if (card && card.dataset.movieUrl) {
            window.location.href = card.dataset.movieUrl;
        }

    });

}


/* =========================================
   POPULAR SEARCH CHIPS
========================================= */

function renderPopularChips() {

    popularChips.innerHTML = POPULAR_SEARCH_TERMS
        .map(
            (term) => `
                <button class="chip-button" data-term="${term}">
                    ${term}
                </button>
            `
        )
        .join("");

    popularChips
        .querySelectorAll(".chip-button")
        .forEach((chip) => {
            chip.addEventListener("click", () => {
                movieSearchInput.value = chip.dataset.term;
                runSearch(chip.dataset.term);
            });
        });

}


/* =========================================
   RECENT SEARCHES (localStorage)
========================================= */

function getRecentSearches() {

    try {
        const stored = localStorage.getItem(RECENT_SEARCH_STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        return [];
    }

}


function saveRecentSearch(term) {

    const cleanTerm = term.trim();

    if (!cleanTerm) {
        return;
    }

    let recent = getRecentSearches().filter(
        (existing) => existing.toLowerCase() !== cleanTerm.toLowerCase()
    );

    recent.unshift(cleanTerm);
    recent = recent.slice(0, MAX_RECENT_SEARCHES);

    localStorage.setItem(RECENT_SEARCH_STORAGE_KEY, JSON.stringify(recent));

    renderRecentSearches();

}


function removeRecentSearch(term) {

    const recent = getRecentSearches().filter(
        (existing) => existing !== term
    );

    localStorage.setItem(RECENT_SEARCH_STORAGE_KEY, JSON.stringify(recent));

    renderRecentSearches();

}


function renderRecentSearches() {

    const recent = getRecentSearches();

    if (recent.length === 0) {

        recentList.innerHTML = `
            <p class="quick-empty-message">
                Your recent searches will show up here.
            </p>
        `;

        return;

    }

    recentList.innerHTML = recent
        .map(
            (term) => `
                <div class="recent-item">
                    <i class="fa-solid fa-clock-rotate-left"></i>
                    <button class="recent-item-text" data-term="${term}">
                        ${term}
                    </button>
                    <button class="recent-item-remove" data-term="${term}" aria-label="Remove">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            `
        )
        .join("");

    recentList.querySelectorAll(".recent-item-text").forEach((button) => {
        button.addEventListener("click", () => {
            movieSearchInput.value = button.dataset.term;
            runSearch(button.dataset.term);
        });
    });

    recentList.querySelectorAll(".recent-item-remove").forEach((button) => {
        button.addEventListener("click", (event) => {
            event.stopPropagation();
            removeRecentSearch(button.dataset.term);
        });
    });

}


/* =========================================
   TRENDING NOW (quick panel)
========================================= */

async function loadTrendingQuickList() {

    if (trendingQuickCache) {
        renderTrendingQuickList(trendingQuickCache);
        return;
    }

    try {

        const trendingURL =
            `${BASE_URL}/trending/movie/week` +
            `?api_key=${API_KEY}` +
            `&language=en-US`;

        const response = await fetch(trendingURL);

        if (!response.ok) {
            throw new Error("Trending request failed");
        }

        const data = await response.json();

        trendingQuickCache = data.results
            .filter((movie) => movie.poster_path)
            .slice(0, 3);

        renderTrendingQuickList(trendingQuickCache);

    } catch (error) {

        console.error("Trending quick list error:", error);

        trendingQuickList.innerHTML = `
            <p class="quick-empty-message">
                Trending movies unavailable.
            </p>
        `;

    }

}


function renderTrendingQuickList(movies) {

    if (!movies || movies.length === 0) {

        trendingQuickList.innerHTML = `
            <p class="quick-empty-message">
                Nothing trending right now.
            </p>
        `;

        return;

    }

    trendingQuickList.innerHTML = movies
        .map(
            (movie) => `
                <button class="trending-item" data-id="${escapeHtml(movie.id)}">
                    <img
                        src="${escapeHtml(`${IMAGE_URL}${movie.poster_path || ""}`)}"
                        alt="${escapeHtml(movie.title)}"
                        loading="lazy"
                        decoding="async"
                        onerror="this.onerror=null;this.src='assets/images/flopcorn-logo.png'"
                    >
                    <div class="trending-info">
                        <div class="trending-title">${escapeHtml(movie.title)}</div>
                        <div class="trending-rating">
                            <i class="fa-solid fa-star"></i>
                            ${movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}
                        </div>
                    </div>
                </button>
            `
        )
        .join("");

    trendingQuickList.querySelectorAll(".trending-item").forEach((item) => {
        item.addEventListener("click", () => {
            openMoviePage(item.dataset.id);
        });
    });

}


/* =========================================
   SHOW QUICK PANEL vs RESULTS PANEL
========================================= */

function showQuickPanel() {

    quickSearchPanel.classList.remove("hide");

    searchResults.classList.remove("show");
    searchResults.innerHTML = "";

    clearSearchInput.classList.remove("show");

}


function showResultsPanel() {

    quickSearchPanel.classList.add("hide");

    searchResults.classList.add("show");

    clearSearchInput.classList.add("show");

}


/* =========================================
   SEARCH INPUT
========================================= */

movieSearchInput.addEventListener("input", function (event) {

    clearTimeout(searchTimer);

    const searchText = event.target.value.trim();

    if (searchText.length === 0) {
        showQuickPanel();
        return;
    }

    clearSearchInput.classList.add("show");

    if (searchText.length < 2) {
        return;
    }

    showResultsPanel();

    searchResults.innerHTML = `
        <p class="search-message">
            <i class="fa-solid fa-spinner fa-spin"></i>
            Searching for movies...
        </p>
    `;

    searchTimer = setTimeout(function () {
        runSearch(searchText);
    }, 500);

});


movieSearchInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {

        clearTimeout(searchTimer);

        const searchText = movieSearchInput.value.trim();

        if (searchText.length >= 2) {
            runSearch(searchText);
        }

    }

});


function runSearch(term) {

    movieSearchInput.value = term;

    showResultsPanel();

    searchResults.innerHTML = `
        <p class="search-message">
            <i class="fa-solid fa-spinner fa-spin"></i>
            Searching for movies...
        </p>
    `;

    searchMovies(term);

}


/* =========================================
   CLEAR SEARCH INPUT (X button)
========================================= */

clearSearchInput.addEventListener("click", function () {

    movieSearchInput.value = "";
    movieSearchInput.focus();

    showQuickPanel();

});


/* =========================================
   RUN SEARCH BUTTON
========================================= */

runSearchButton.addEventListener("click", function () {

    const searchText = movieSearchInput.value.trim();

    if (searchText.length >= 2) {
        runSearch(searchText);
    }

});


/* =========================================
   SEARCH MOVIES USING TMDB
========================================= */

async function searchMovies(movieName) {

    try {

        const searchURL =
            `${BASE_URL}/search/movie` +
            `?api_key=${API_KEY}` +
            `&language=en-US` +
            `&query=${encodeURIComponent(movieName)}` +
            `&page=1` +
            `&include_adult=false`;

        const response = await fetch(searchURL);

        if (!response.ok) {
            throw new Error("Movie search failed");
        }

        const movieData = await response.json();

        const moviesWithPosters = movieData.results.filter(
            (movie) => movie.poster_path && !BLOCKED_MOVIE_IDS.has(movie.id)
        );

        if (moviesWithPosters.length === 0) {

            searchResults.innerHTML = `
                <p class="search-message">
                    No movies were found.
                </p>
            `;

            return;

        }

        saveRecentSearch(movieName);

        displaySearchResultMovies(
            moviesWithPosters.slice(0, 12),
            searchResults
        );

    } catch (error) {

        console.error("Movie search error:", error);

        searchResults.innerHTML = `
            <p class="search-message">
                Search is unavailable.
                Please try again.
            </p>
        `;

    }

}


/* =========================================
   DISPLAY SEARCH RESULT CARDS
   (TMDB info + Flop Corn user rating, when available)
========================================= */

function displaySearchResultMovies(movies, container) {

    container.innerHTML = "";

    movies.forEach((movie) => {

        const movieYear = movie.release_date
            ? movie.release_date.substring(0, 4)
            : "Coming Soon";

        const movieGenre =
            movie.genre_ids && movie.genre_ids.length > 0
                ? genres[movie.genre_ids[0]] || "Movie"
                : "Movie";

        const movieRating = movie.vote_average
            ? movie.vote_average.toFixed(1)
            : "N/A";

        const flopcornRating = flopcornRatingsByMovieId[movie.id];

        const movieCard = document.createElement("article");

        movieCard.className = "movie-card";

        movieCard.innerHTML = `
            <div class="movie-poster">
                <img
                    src="${escapeHtml(`${IMAGE_URL}${movie.poster_path || ""}`)}"
                    alt="${escapeHtml(movie.title)} movie poster"
                    loading="lazy"
                        decoding="async"
                    onerror="this.onerror=null;this.src='assets/images/flopcorn-logo.png'"
                >
                <div class="movie-rating">
                    <i class="fa-solid fa-star"></i>
                    ${movieRating}
                </div>
                <div class="poster-overlay">
                    <div class="poster-play-button">
                        <i class="fa-solid fa-arrow-right"></i>
                    </div>
                </div>
            </div>
            <div class="movie-info">
                <h3>${escapeHtml(movie.title)}</h3>
                <div class="movie-details">
                    <span>${movieYear}</span>
                    <span class="movie-genre">${movieGenre}</span>
                </div>
                ${
                    flopcornRating
                        ? `<div class="movie-details">
                               <span>🍿 ${flopcornRating.averageRating.toFixed(1)}
                               Flop Corn (${flopcornRating.reviewCount})</span>
                           </div>`
                        : ""
                }
            </div>
        `;

        movieCard.addEventListener("click", () => {
            openMoviePage(movie.id);
        });

        container.appendChild(movieCard);

    });

}


/* =========================================
   OPEN SEARCH WINDOW
========================================= */

openSearch.addEventListener("click", function () {

    searchOverlay.classList.add("show");

    document.body.style.overflow = "hidden";

    renderPopularChips();
    renderRecentSearches();
    loadTrendingQuickList();

    if (movieSearchInput.value.trim().length === 0) {
        showQuickPanel();
    }

    setTimeout(function () {
        movieSearchInput.focus();
    }, 300);

});


/* =========================================
   CLOSE SEARCH WINDOW
========================================= */

closeSearch.addEventListener("click", closeMovieSearch);

if (viewAllTrendingLink) {
    viewAllTrendingLink.addEventListener("click", closeMovieSearch);
}


function closeMovieSearch() {

    searchOverlay.classList.remove("show");

    document.body.style.overflow = "";

}


/* CLOSE SEARCH WITH ESCAPE KEY */

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {
        closeMovieSearch();
    }

});


/* =========================================
   MOBILE MENU
========================================= */

mobileMenuButton.addEventListener(

    "click",

    function () {

        mobileMenu.classList.toggle(

            "show"

        );

    }

);


document.querySelectorAll(

    ".mobile-menu a"

).forEach(

    function (menuLink) {


        menuLink.addEventListener(

            "click",

            function () {

                mobileMenu.classList.remove(

                    "show"

                );

            }

        );

    }

);


/* =========================================
   LOGIN BUTTONS
========================================= */

const loginButton =
    document.getElementById(
        "signInButton"
    );


const joinCommunityButton =

    document.getElementById(

        "joinCommunityButton"

    );


const writeReviewButton =

    document.getElementById(

        "writeReviewButton"

    );


if (writeReviewButton) {

    writeReviewButton.addEventListener("click", (event) => {

        if (!auth.currentUser) {

            event.preventDefault();

            alert("Sign in with Google to write a movie review 🍿");

            loginButton?.click();

            return;

        }

        // Signed-in users go to the movie sections where they can pick a
        // movie and open its review form.
        window.location.href = "#trending";

    });

}

if (joinCommunityButton) {

    joinCommunityButton.addEventListener("click", () => {
        if (auth.currentUser) {
            alert("You are already part of the Flop Corn community 🍿");
        } else {
            loginButton?.click();
        }
    });

}





/* =========================================
   NAVBAR SCROLL EFFECT
========================================= */

window.addEventListener(

    "scroll",

    function () {


        const navbar =

            document.querySelector(

                ".navbar"

            );


        if (

            window.scrollY > 50

        ) {

            navbar.style.background =

                "rgba(7, 7, 7, 0.96)";

        }


        else {

            navbar.style.background =

                "rgba(7, 7, 7, 0.78)";

        }

    }

);


/* =========================================
   LOAD REAL MOVIES
========================================= */


/* LOAD TRENDING MOVIES */
/* NOTE: TMDB's /trending endpoint has no region filter, so it was
   pulling in mostly US/Hollywood titles. Switched to a discover
   query scoped to region=IN + release_type (theatrical/digital)
   so "trending" reflects movies that actually released in India,
   sorted by popularity — same approach as the release calendar. */

getMovies(
    "/discover/movie?region=IN&with_release_type=2|3&sort_by=popularity.desc",
    trendingMovies
);



/* LOAD BOLLYWOOD MOVIES */

getMovies(

"/discover/movie?with_original_language=hi&sort_by=popularity.desc",

    bollywoodMovies

);

/* LOAD SOUTH INDIAN MOVIES */

getMovies(

    "/discover/movie?with_original_language=te|ta|kn|ml&sort_by=popularity.desc",

    southIndianMovies

);


/* LOAD NEW MOVIES */
/* NOTE: added region=IN so "New Release" shows what's actually
   releasing in India instead of the default US now-playing list. */

getMovies(

    "/movie/now_playing?region=IN",

    newMovies

);
document.querySelectorAll(".view-all-button").forEach((button) => {
    button.addEventListener("click", () => {
        const category = button.dataset.category;

        if (category === "trending") {
            window.location.href =
                "https://www.themoviedb.org/trending/movie/day";
        }

        if (category === "new") {
            window.location.href =
                "https://www.themoviedb.org/movie/now-playing";
        }
    });
});
/* =========================
   USER PROFILE MENU
========================= */

const profileMenu = document.getElementById("profileMenu");
const profileMenuPhoto = document.getElementById("profileMenuPhoto");
const profileMenuName = document.getElementById("profileMenuName");
const profileMenuEmail = document.getElementById("profileMenuEmail");
const profileSignOutButton = document.getElementById("profileSignOutButton");
const adminButton = document.getElementById("adminButton");

const FALLBACK_AVATAR = "assets/images/flopcorn-logo.png";

function applyAvatar(image, url) {

    if (!image) {
        return;
    }

    image.onerror = () => {
        image.onerror = null;
        image.src = FALLBACK_AVATAR;
    };

    image.src = url || FALLBACK_AVATAR;

}
if (adminButton) {
    adminButton.addEventListener("click", () => {
        window.location.href = "admin.html";
    });
}
/* OPEN AND CLOSE PROFILE MENU */

loginButton.onclick = function (event) {

    const user = auth.currentUser;

    /* Allow normal Google login if signed out */
    if (!user) {
        return;
    }

    event.preventDefault();
    event.stopPropagation();

    profileMenuName.textContent =
        user.displayName || "Flop Corn User";

    profileMenuEmail.textContent =
        user.email || "";

    applyAvatar(profileMenuPhoto, user.photoURL);

    profileMenu.classList.toggle("show");

};

/* Close menu when clicking outside */
document.addEventListener("click", (event) => {

    if (
        !profileMenu.contains(event.target) &&
        !loginButton.contains(event.target)
    ) {
        profileMenu.classList.remove("show");
    }

});

/* Sign out */
profileSignOutButton.addEventListener("click", async () => {

    await signOut(auth);

    profileMenu.classList.remove("show");

});
/* =====================================
   FULL USER PROFILE POPUP
===================================== */

const myProfileButton =
    document.getElementById("myProfileButton");

const fullProfileOverlay =
    document.getElementById("fullProfileOverlay");

const closeProfileButton =
    document.getElementById("closeProfileButton");

const fullProfilePhoto =
    document.getElementById("fullProfilePhoto");

const fullProfileName =
    document.getElementById("fullProfileName");

const fullProfileEmail =
    document.getElementById("fullProfileEmail");


/* OPEN FULL PROFILE */

if (myProfileButton && fullProfileOverlay) {

    myProfileButton.addEventListener("click", () => {

        const user = auth.currentUser;

        if (!user) return;

        applyAvatar(fullProfilePhoto, user.photoURL);

        

        fullProfileEmail.textContent =
            user.email || "Email not available";

        fullProfileOverlay.classList.add("show");
        
loadUserWatchlist();
loadUserCollections();
        profileMenu.classList.remove("show");

    });

}


/* CLOSE USING X BUTTON */

if (closeProfileButton) {

    closeProfileButton.addEventListener("click", () => {

        fullProfileOverlay.classList.remove("show");

    });

}


/* CLOSE BY CLICKING OUTSIDE */

if (fullProfileOverlay) {

    fullProfileOverlay.addEventListener("click", (event) => {

        if (event.target === fullProfileOverlay) {

            fullProfileOverlay.classList.remove("show");

        }

    });
    }

    /* =========================================
   TOP RATED ON FLOP CORN 🏆
========================================= */

/* DISPLAY TOP-RATED MOVIES */

function displayTopRatedMovies(
    movies
) {

    if (!topRatedMovies) {
        return;
    }


    if (movies.length === 0) {

        topRatedMovies.innerHTML = `

            <p class="search-message">

                No Flop Corn ratings yet 🍿

            </p>

        `;

        return;

    }


    topRatedMovies.innerHTML = "";


    movies.forEach(

        (movie, index) => {


            const movieCard =

                document.createElement(
                    "article"
                );


            movieCard.className =

                "movie-card";


            const posterImage =

                movie.poster

                ?

                `${IMAGE_URL}${movie.poster}`

                :

                "assets/images/flopcorn-logo.png";


            movieCard.innerHTML = `

                <div class="movie-poster">

                    <img

                        src="${escapeHtml(posterImage)}"

                        alt="${escapeHtml(movie.title)} movie poster"

                        loading="lazy"
                        decoding="async"

                        onerror="this.onerror=null;this.src='assets/images/flopcorn-logo.png'"

                    >


                    <div class="movie-rating">

                        🏆

                        ${movie.averageRating
                            .toFixed(1)}

                    </div>


                    <div class="poster-overlay">

                        <div
                            class="poster-play-button"
                        >

                            <i class=
                            "fa-solid fa-arrow-right">
                            </i>

                        </div>

                    </div>

                </div>


                <div class="movie-info">

                    <h3>

                        ${index + 1}.
                        ${escapeHtml(movie.title)}

                    </h3>


                    <div class="movie-details">

                        <span>

                            ⭐
                            ${movie.averageRating
                                .toFixed(1)}/10

                        </span>


                        <span class="movie-genre">

                            ${movie.reviewCount}

                            ${
                                movie.reviewCount === 1

                                ?

                                "Review"

                                :

                                "Reviews"
                            }

                        </span>

                    </div>

                </div>

            `;


            movieCard.addEventListener(

                "click",

                () => {

                    openMoviePage(
                        movie.id
                    );

                }

            );


            topRatedMovies.appendChild(

                movieCard

            );

        }

    );

}

/* =========================================
   TOP ROASTED MOVIES 🔥
========================================= */

/* DISPLAY TOP-ROASTED MOVIES */

function displayTopRoastedMovies(
    movies
) {

    if (!topRoastedMovies) {
        return;
    }


    if (movies.length === 0) {

        topRoastedMovies.innerHTML = `

            <p class="search-message">

                No Flop Corn ratings yet 🍿

            </p>

        `;

        return;

    }


    topRoastedMovies.innerHTML = "";


    movies.forEach(

        (movie, index) => {


            const movieCard =

                document.createElement(
                    "article"
                );


            movieCard.className =

                "movie-card";


            const posterImage =

                movie.poster

                ?

                `${IMAGE_URL}${movie.poster}`

                :

                "assets/images/flopcorn-logo.png";


            movieCard.innerHTML = `

                <div class="movie-poster">

                    <img

                        src="${escapeHtml(posterImage)}"

                        alt="${escapeHtml(movie.title)} movie poster"

                        loading="lazy"
                        decoding="async"

                        onerror="this.onerror=null;this.src='assets/images/flopcorn-logo.png'"

                    >


                    <div class="movie-rating">

                        🔥

                        ${movie.averageRating
                            .toFixed(1)}

                    </div>


                    <div class="poster-overlay">

                        <div
                            class="poster-play-button"
                        >

                            <i class=
                            "fa-solid fa-arrow-right">
                            </i>

                        </div>

                    </div>

                </div>


                <div class="movie-info">

                    <h3>

                        ${index + 1}.
                        ${escapeHtml(movie.title)}

                    </h3>


                    <div class="movie-details">

                        <span>

                            ⭐
                            ${movie.averageRating
                                .toFixed(1)}/10

                        </span>


                        <span class="movie-genre">

                            ${movie.reviewCount}

                            ${
                                movie.reviewCount === 1

                                ?

                                "Review"

                                :

                                "Reviews"
                            }

                        </span>

                    </div>

                </div>

            `;


            movieCard.addEventListener(

                "click",

                () => {

                    openMoviePage(
                        movie.id
                    );

                }

            );


            topRoastedMovies.appendChild(

                movieCard

            );

        }

    );

}

/* =========================================
   MY WATCHLIST ❤️
========================================= */

const profileWatchlist =
    document.getElementById("profileWatchlist");


function loadUserWatchlist() {

    const user = auth.currentUser;


    if (!user || !profileWatchlist) {

        return;

    }


    profileWatchlist.innerHTML = `

        <p class="watchlist-message">

            Loading your Watchlist... 🍿

        </p>

    `;


    const userWatchlistQuery =

        query(

            collection(
                db,
                "watchlists"
            ),

            where(
                "userId",
                "==",
                user.uid
            )

        );


    onSnapshot(

        userWatchlistQuery,

        (snapshot) => {


            if (snapshot.empty) {

                profileWatchlist.innerHTML = `

                    <p class="watchlist-message">

                        Your Watchlist is empty. ❤️

                        <br>

                        Save a movie to watch it later!

                    </p>

                `;

                return;

            }


            profileWatchlist.innerHTML = "";


            snapshot.forEach(

                (movieDocument) => {


                    const movie =

                        movieDocument.data();


                    const watchlistMovie =

                        document.createElement(
                            "div"
                        );


                    watchlistMovie.className =

                        "watchlist-movie-card";


                    const posterImage =

                        movie.moviePoster

                        ?

                        `${IMAGE_URL}${movie.moviePoster}`

                        :

                        "assets/images/flopcorn-logo.png";


                    const ratingValue = Number(movie.movieRating);

                    const ratingLabel = Number.isFinite(ratingValue)
                        ? ratingValue.toFixed(1)
                        : "N/A";


                    watchlistMovie.innerHTML = `

                        <img

                            src="${escapeHtml(posterImage)}"

                            alt="${escapeHtml(movie.movieTitle || "Movie poster")}"

                            onerror="this.onerror=null;this.src='assets/images/flopcorn-logo.png'"

                        >


                        <div>

                            <strong>

                                ${escapeHtml(movie.movieTitle || "Untitled movie")}

                            </strong>


                            <span>

                                ⭐

                                ${ratingLabel}

                            </span>

                        </div>

                    `;


                    watchlistMovie.addEventListener(

                        "click",

                        () => {

                            openMoviePage(

                                movie.movieId

                            );

                        }

                    );


                    profileWatchlist.appendChild(

                        watchlistMovie

                    );

                }

            );

        },


        (error) => {

            console.error(

                "Watchlist loading error:",

                error

            );


            profileWatchlist.innerHTML = `

                <p class="watchlist-message">

                    Your Watchlist could not load.

                </p>

            `;

        }

    );

}

/* =========================================
   MY COLLECTIONS 🎬
========================================= */

const profileCollections =
    document.getElementById("profileCollections");

const newCollectionButton =
    document.getElementById("newCollectionButton");

const createCollectionOverlay =
    document.getElementById("createCollectionOverlay");

const newCollectionNameInput =
    document.getElementById("newCollectionNameInput");

const newCollectionDescInput =
    document.getElementById("newCollectionDescInput");

const newCollectionPublicCheckbox =
    document.getElementById("newCollectionPublicCheckbox");

const submitCreateCollectionButton =
    document.getElementById("submitCreateCollectionButton");

const cancelCreateCollectionButton =
    document.getElementById("cancelCreateCollectionButton");

const closeCreateCollectionButton =
    document.getElementById("closeCreateCollectionButton");

const collectionDetailOverlay =
    document.getElementById("collectionDetailOverlay");

const collectionDetailName =
    document.getElementById("collectionDetailName");

const collectionDetailDescription =
    document.getElementById("collectionDetailDescription");

const collectionDetailCount =
    document.getElementById("collectionDetailCount");

const collectionDetailPrivacy =
    document.getElementById("collectionDetailPrivacy");

const collectionDetailMovies =
    document.getElementById("collectionDetailMovies");

const togglePrivacyButton =
    document.getElementById("togglePrivacyButton");

const deleteCollectionButton =
    document.getElementById("deleteCollectionButton");

const closeCollectionDetailButton =
    document.getElementById("closeCollectionDetailButton");


let userCollectionsCache = [];
let unsubscribeUserCollections = null;
let activeCollectionId = null;


function loadUserCollections() {

    const user = auth.currentUser;

    if (!user || !profileCollections) {
        return;
    }

    profileCollections.innerHTML = `
        <p class="collections-message">
            Loading your collections... 🍿
        </p>
    `;

    if (unsubscribeUserCollections) {
        unsubscribeUserCollections();
    }

    unsubscribeUserCollections = listenUserCollections(

        user.uid,

        (items) => {

            userCollectionsCache = items;

            if (items.length === 0) {

                profileCollections.innerHTML = `
                    <p class="collections-message">
                        No collections yet. Create your first one! 🎬
                    </p>
                `;

                return;

            }

            profileCollections.innerHTML = items
                .map((coll) => renderCollectionCardHTML(coll))
                .join("");

            profileCollections
                .querySelectorAll(".collection-card")
                .forEach((card) => {

                    card.addEventListener("click", () => {

                        const collectionId =
                            card.getAttribute("data-collection-id");

                        openCollectionDetail(collectionId);

                    });

                });

            /* keep detail popup in sync if it's open */

            if (activeCollectionId) {

                const updated = items.find(
                    (c) => c.id === activeCollectionId
                );

                if (updated) {
                    renderCollectionDetail(updated);
                } else {
                    collectionDetailOverlay.classList.remove("show");
                }

            }

        },

        (error) => {

            console.error("Collections loading error:", error);

            profileCollections.innerHTML = `
                <p class="collections-message">
                    Your collections could not load.
                </p>
            `;

        }

    );

}


/* OPEN "NEW COLLECTION" MODAL */

if (newCollectionButton) {

    newCollectionButton.addEventListener("click", () => {

        if (!auth.currentUser) {
            alert("Please sign in with Google to create collections 🍿");
            return;
        }

        newCollectionNameInput.value = "";
        newCollectionDescInput.value = "";
        newCollectionPublicCheckbox.checked = true;

        createCollectionOverlay.classList.add("show");

    });

}

function closeCreateCollectionModal() {
    createCollectionOverlay.classList.remove("show");
}

if (cancelCreateCollectionButton) {
    cancelCreateCollectionButton.addEventListener("click", closeCreateCollectionModal);
}

if (closeCreateCollectionButton) {
    closeCreateCollectionButton.addEventListener("click", closeCreateCollectionModal);
}

if (createCollectionOverlay) {

    createCollectionOverlay.addEventListener("click", (event) => {

        if (event.target === createCollectionOverlay) {
            closeCreateCollectionModal();
        }

    });

}

if (submitCreateCollectionButton) {

    submitCreateCollectionButton.addEventListener("click", async () => {

        const name = newCollectionNameInput.value.trim();

        if (!name) {
            alert("Please give your collection a name 🎬");
            return;
        }

        try {

            await createCollection({
                name,
                description: newCollectionDescInput.value,
                isPublic: newCollectionPublicCheckbox.checked
            });

            closeCreateCollectionModal();

        } catch (error) {

            console.error("Create collection error:", error);
            alert("Could not create collection. Please try again.");

        }

    });

}


/* COLLECTION DETAIL POPUP */

function openCollectionDetail(collectionId) {

    const coll = userCollectionsCache.find((c) => c.id === collectionId);

    if (!coll) {
        return;
    }

    activeCollectionId = collectionId;

    renderCollectionDetail(coll);

    collectionDetailOverlay.classList.add("show");

}

function renderCollectionDetail(coll) {

    collectionDetailName.textContent = coll.name;

    collectionDetailDescription.textContent = coll.description || "";

    const movies = collectionMoviesArray(coll);

    collectionDetailCount.textContent =
        `${movies.length} movie${movies.length === 1 ? "" : "s"}`;

    collectionDetailPrivacy.innerHTML = coll.isPublic
        ? `<i class="fa-solid fa-globe"></i> Public`
        : `<i class="fa-solid fa-lock"></i> Private`;

    togglePrivacyButton.innerHTML = coll.isPublic
        ? `<i class="fa-solid fa-lock"></i> Make Private`
        : `<i class="fa-solid fa-globe"></i> Make Public`;

    if (movies.length === 0) {

        collectionDetailMovies.innerHTML = `
            <p class="collections-message">
                No movies in this collection yet. Add some from any movie page!
            </p>
        `;

        return;

    }

    collectionDetailMovies.innerHTML = movies.map((movie) => `

        <div class="collection-detail-movie" data-movie-id="${escapeHtml(movie.movieId)}">

            <img
                src="${escapeHtml(movie.poster
                    ? POSTER_IMAGE_URL + movie.poster
                    : "assets/images/flopcorn-logo.png")}"
                alt="${escapeHtml(movie.title || "Movie poster")}"
                onerror="this.onerror=null;this.src='assets/images/flopcorn-logo.png'"
            >

            <button
                class="remove-movie-button"
                data-remove-movie-id="${escapeHtml(movie.movieId)}"
                title="Remove from collection"
            >
                ×
            </button>

        </div>

    `).join("");

    collectionDetailMovies
        .querySelectorAll(".collection-detail-movie")
        .forEach((card) => {

            card.addEventListener("click", (event) => {

                if (event.target.closest(".remove-movie-button")) {
                    return;
                }

                const movieId = card.getAttribute("data-movie-id");

                collectionDetailOverlay.classList.remove("show");

                openMoviePage(movieId);

            });

        });

    collectionDetailMovies
        .querySelectorAll(".remove-movie-button")
        .forEach((button) => {

            button.addEventListener("click", async (event) => {

                event.stopPropagation();

                const movieId = button.getAttribute("data-remove-movie-id");

                try {
                    await removeMovieFromCollection(activeCollectionId, movieId);
                } catch (error) {
                    console.error("Remove movie error:", error);
                    alert("Could not remove movie. Please try again.");
                }

            });

        });

}

if (closeCollectionDetailButton) {

    closeCollectionDetailButton.addEventListener("click", () => {
        collectionDetailOverlay.classList.remove("show");
        activeCollectionId = null;
    });

}

if (collectionDetailOverlay) {

    collectionDetailOverlay.addEventListener("click", (event) => {

        if (event.target === collectionDetailOverlay) {
            collectionDetailOverlay.classList.remove("show");
            activeCollectionId = null;
        }

    });

}

if (togglePrivacyButton) {

    togglePrivacyButton.addEventListener("click", async () => {

        const coll = userCollectionsCache.find(
            (c) => c.id === activeCollectionId
        );

        if (!coll) {
            return;
        }

        try {

            await updateCollectionMeta(activeCollectionId, {
                isPublic: !coll.isPublic
            });

        } catch (error) {

            console.error("Update privacy error:", error);
            alert("Could not update privacy. Please try again.");

        }

    });

}

if (deleteCollectionButton) {

    deleteCollectionButton.addEventListener("click", async () => {

        if (!activeCollectionId) {
            return;
        }

        const confirmDelete = confirm(
            "Delete this collection? This can't be undone."
        );

        if (!confirmDelete) {
            return;
        }

        try {

            await deleteCollection(activeCollectionId);

            collectionDetailOverlay.classList.remove("show");
            activeCollectionId = null;

        } catch (error) {

            console.error("Delete collection error:", error);
            alert("Could not delete collection. Please try again.");

        }

    });

}

/* =========================================
   SHOW LANGUAGE MOVIES INSIDE FLOP CORN
========================================= */

const languageMovies =
    document.getElementById("languageMovies");

const selectedLanguageTitle =
    document.getElementById("selectedLanguageTitle");


const languageNames = {

    hi: "🇮🇳 Hindi Movies",

    te: "🔥 Telugu Movies",

    ta: "🎭 Tamil Movies",

    kn: "⭐ Kannada Movies",

    ml: "🎞️ Malayalam Movies"

};


document.querySelectorAll(".language-button").forEach(

    (button) => {

        button.addEventListener("click", () => {

            const selectedLanguage =
                button.dataset.language;


            selectedLanguageTitle.textContent =

                languageNames[selectedLanguage];


            languageMovies.innerHTML = `

                <div class="loading-card"></div>

                <div class="loading-card"></div>

                <div class="loading-card"></div>

                <div class="loading-card"></div>

                <div class="loading-card"></div>

            `;


            getMovies(

                `/discover/movie?with_original_language=${selectedLanguage}&sort_by=popularity.desc`,

                languageMovies

            );


            selectedLanguageTitle.scrollIntoView({

                behavior: "smooth",

                block: "start"

            });

        });

    }

);

/* =========================================
   FLOP CORN USERNAME SYSTEM 🍿
========================================= */

const usernameOverlay =
    document.getElementById("usernameOverlay");

const usernameInput =
    document.getElementById("usernameInput");

const usernameMessage =
    document.getElementById("usernameMessage");

const saveUsernameButton =
    document.getElementById("saveUsernameButton");


/* CHECK WHETHER USER HAS A USERNAME */

async function checkUserUsername() {

    const user = auth.currentUser;

    if (!user) {
        return;
    }


    try {

        const userReference =
            doc(db, "users", user.uid);

        const userSnapshot =
            await getDoc(userReference);


        /* OPEN POPUP FOR NEW USER */

        if (
            !userSnapshot.exists() ||
            !userSnapshot.data().username
        ) {

            usernameOverlay.classList.add(
                "show"
            );

            document.body.style.overflow =
                "hidden";

            setTimeout(() => {

                usernameInput.focus();

            }, 300);

        }


        /* SHOW SAVED USERNAME */

        else {

            const savedUsername =
                userSnapshot.data().username;

            profileMenuName.textContent =
                `@${savedUsername}`;

            fullProfileName.textContent =
                `@${savedUsername}`;

        }

    }

    catch (error) {

        console.error(
            "Username checking error:",
            error
        );

    }

}


/* SAVE NEW USERNAME */

saveUsernameButton.addEventListener(

    "click",

    async () => {


        const user =
            auth.currentUser;


        if (!user) {

            usernameMessage.textContent =
                "Please sign in first.";

            return;

        }


        const username =

            usernameInput
            .value
            .trim();


        /* USERNAME RULES */

        if (username.length < 3) {

            usernameMessage.textContent =

                "Username must contain at least 3 characters.";

            return;

        }


        if (username.length > 20) {

            usernameMessage.textContent =

                "Username cannot be longer than 20 characters.";

            return;

        }


        if (
            !/^[a-zA-Z0-9_]+$/
            .test(username)
        ) {

            usernameMessage.textContent =

                "Use only letters, numbers and underscores.";

            return;

        }


        try {

            saveUsernameButton.disabled =
                true;

            saveUsernameButton.textContent =
                "Creating username...";


            const usernameId =

                username.toLowerCase();


            const usernameReference =

                doc(
                    db,
                    "usernames",
                    usernameId
                );


            const usernameSnapshot =

                await getDoc(
                    usernameReference
                );


            /* USERNAME ALREADY EXISTS */

            if (
                usernameSnapshot.exists()
            ) {

                usernameMessage.textContent =

                    "This username is already taken. Try another one.";

                saveUsernameButton.disabled =
                    false;

                saveUsernameButton.innerHTML =

                    `<i class="fa-solid fa-check"></i>
                    Create Username`;

                return;

            }

            /* GET OLD USERNAME */

const userProfileReference =

    doc(
        db,
        "users",
        user.uid
    );


const oldUserSnapshot =

    await getDoc(
        userProfileReference
    );


let oldUsernameId = "";


if (
    oldUserSnapshot.exists() &&
    oldUserSnapshot.data().usernameLower
) {

    oldUsernameId =

        oldUserSnapshot
        .data()
        .usernameLower;

}


/* REMOVE OLD USERNAME */

if (
    oldUsernameId &&
    oldUsernameId !== usernameId
) {

    await deleteDoc(

        doc(
            db,
            "usernames",
            oldUsernameId
        )

    );

}

            /* SAVE USER PROFILE */

            await setDoc(
                userProfileReference,

                {

                    username:
                        username,

                    usernameLower:
                        usernameId,

                    email:
                        user.email || "",

                    photoURL:
                        user.photoURL || "",

                    userId:
                        user.uid

                },

                {
                    merge: true
                }

            );


            /* RESERVE UNIQUE USERNAME */

            await setDoc(

                usernameReference,

                {

                    userId:
                        user.uid,

                    username:
                        username

                }

            );


            /* SHOW USERNAME */

            profileMenuName.textContent =
                `@${username}`;

            fullProfileName.textContent =
                `@${username}`;


            usernameOverlay.classList.remove(
                "show"
            );

            document.body.style.overflow =
                "";


            usernameInput.value =
                "";

            usernameMessage.textContent =
                "";


            alert(
                `Welcome @${username}! 🍿`
            );

        }


        catch (error) {

            console.error(

                "Username saving error:",

                error

            );


            usernameMessage.textContent =

                "Username could not be saved. Please try again.";


            saveUsernameButton.disabled =
                false;


            saveUsernameButton.innerHTML =

                `<i class="fa-solid fa-check"></i>
                Create Username`;

        }

    }

);

/* =========================================
   BACKFILL GOOGLE PROFILE PHOTOS 🖼️
========================================= */

/*
 * Reviews written before Google avatars were stored have no userPhoto,
 * so they show an initials placeholder. When that reviewer signs in,
 * copy their current Google photo onto their own review documents.
 * Failures are ignored (Firestore rules may forbid updates).
 */
async function backfillOwnReviewPhotos(user) {

    if (!user || !user.photoURL) return;

    const guardKey = `flopcorn_photo_backfill_${user.uid}`;

    try {

        if (sessionStorage.getItem(guardKey)) return;
        sessionStorage.setItem(guardKey, "1");

    } catch (error) {
        // sessionStorage can be blocked; the guard is only an optimisation.
    }

    try {

        const snapshot = await getDocs(
            query(
                collection(db, "reviews"),
                where("userId", "==", user.uid)
            )
        );

        const updates = [];

        snapshot.forEach((reviewDocument) => {

            const review = reviewDocument.data();

            if (!review.userPhoto) {

                updates.push(
                    setDoc(
                        doc(db, "reviews", reviewDocument.id),
                        { userPhoto: user.photoURL },
                        { merge: true }
                    )
                );

            }

        });

        if (updates.length > 0) {
            await Promise.allSettled(updates);
        }

    } catch (error) {

        console.warn("Review photo backfill skipped:", error);

    }

}

/* =========================================
   CHECK USERNAME AFTER LOGIN 🍿
========================================= */

onAuthStateChanged(auth, async (user) => {

    // Firebase can restore the user after the first reviews snapshot, so
    // redraw the homepage cards to show/hide the owner delete buttons.
    if (homepageReviews) {
        renderHomepageReviews(
            latestHomepageReviewDocuments,
            latestHomepageReviewerPhotos
        );
    }

    if (user) {

        checkUserUsername();
        backfillOwnReviewPhotos(user);

        const userSnap = await getDoc(doc(db, "users", user.uid));

        if (userSnap.exists() &&
            (userSnap.data().isAdmin || isAdminEmail(user.email))) {
            adminButton.style.display = "flex";
        }

    } else {

        usernameOverlay.classList.remove("show");
        document.body.style.overflow = "";

    }

});
/* =========================================
   OPEN CHANGE USERNAME POPUP ✏️
========================================= */

const changeUsernameButton =
    document.getElementById(
        "changeUsernameButton"
    );


if (changeUsernameButton) {

    changeUsernameButton.addEventListener(

        "click",

        async () => {

            const user =
                auth.currentUser;


            if (!user) {

                alert(
                    "Please sign in first 🍿"
                );

                return;

            }


            try {

                const userSnapshot =

                    await getDoc(

                        doc(
                            db,
                            "users",
                            user.uid
                        )

                    );


                if (
                    userSnapshot.exists()
                ) {

                    usernameInput.value =

                        userSnapshot
                        .data()
                        .username || "";

                }


                usernameMessage.textContent =
                    "";


                usernameOverlay.classList.add(
                    "show"
                );


                fullProfileOverlay.classList.remove(
                    "show"
                );


                document.body.style.overflow =
                    "hidden";


                setTimeout(() => {

                    usernameInput.focus();

                    usernameInput.select();

                }, 300);

            }


            catch (error) {

                console.error(

                    "Change username error:",

                    error

                );


                alert(

                    "Could not open the username editor."

                );

            }

        }

    );

}
/* =====================================
   CHANGING ICONIC MOVIE DIALOGUES 🍿
===================================== */

const marvelQuotes = [

    {
        quote: "“May the Force be with you.”",
        character: "— Star Wars"
    },

    {
        quote: "“I'll be back.”",
        character: "— The Terminator"
    },

    {
        quote: "“Why so serious?”",
        character: "— The Dark Knight"
    },

    {
        quote: "“I'm the king of the world!”",
        character: "— Titanic"
    },

    {
        quote: "“Life is like a box of chocolates.”",
        character: "— Forrest Gump"
    },

    {
        quote: "“You can't handle the truth!”",
        character: "— A Few Good Men"
    },

    {
        quote: "“Keep your friends close, but your enemies closer.”",
        character: "— The Godfather Part II"
    },

    {
        quote: "“Say hello to my little friend!”",
        character: "— Scarface"
    },

    {
        quote: "“To infinity and beyond!”",
        character: "— Toy Story"
    },

    {
        quote: "“There's no place like home.”",
        character: "— The Wizard of Oz"
    },

    {
        quote: "“Houston, we have a problem.”",
        character: "— Apollo 13"
    },

    {
        quote: "“I see dead people.”",
        character: "— The Sixth Sense"
    },

    {
        quote: "“Carpe diem. Seize the day.”",
        character: "— Dead Poets Society"
    },

    {
        quote: "“Roads? Where we're going, we don't need roads.”",
        character: "— Back to the Future"
    },

    {
        quote: "“You shall not pass!”",
        character: "— The Lord of the Rings"
    },

    {
        quote: "“My precious.”",
        character: "— The Lord of the Rings"
    },

    {
        quote: "“After all this time?”",
        character: "— Harry Potter and the Deathly Hallows"
    },

    {
        quote: "“Always.”",
        character: "— Harry Potter and the Deathly Hallows"
    },

    {
        quote: "“I am Iron Man.”",
        character: "— Iron Man"
    },

    {
        quote: "“Avengers... Assemble!”",
        character: "— Avengers: Endgame"
    },

    {
        quote: "“I can do this all day.”",
        character: "— Captain America: The First Avenger"
    },

    {
        quote: "“Whatever it takes.”",
        character: "— Avengers: Endgame"
    },

    {
        quote: "“Wakanda Forever!”",
        character: "— Black Panther"
    },

    {
        quote: "“With great power comes great responsibility.”",
        character: "— Spider-Man"
    },

    {
        quote: "“I'm Batman.”",
        character: "— Batman"
    },

    {
        quote: "“I am vengeance.”",
        character: "— The Batman"
    },

    {
        quote: "“Why do we fall? So we can learn to pick ourselves up.”",
        character: "— Batman Begins"
    },

    {
        quote: "“Some men just want to watch the world burn.”",
        character: "— The Dark Knight"
    },

    {
        quote: "“You either die a hero or live long enough to become the villain.”",
        character: "— The Dark Knight"
    },

    {
        quote: "“Maximum effort.”",
        character: "— Deadpool"
    },

    {
        quote: "“We are Groot.”",
        character: "— Guardians of the Galaxy"
    },

    {
        quote: "“I am Groot.”",
        character: "— Guardians of the Galaxy"
    },

    {
        quote: "“Dormammu, I've come to bargain.”",
        character: "— Doctor Strange"
    },

    {
        quote: "“We have a Hulk.”",
        character: "— The Avengers"
    },

    {
        quote: "“Puny God.”",
        character: "— The Avengers"
    },

    {
        quote: "“I'm always angry.”",
        character: "— The Avengers"
    },

    {
        quote: "“I am inevitable.”",
        character: "— Avengers: Endgame"
    },

    {
        quote: "“Just keep swimming.”",
        character: "— Finding Nemo"
    },

    {
        quote: "“Ohana means family.”",
        character: "— Lilo & Stitch"
    },

    {
        quote: "“Hakuna Matata.”",
        character: "— The Lion King"
    },

    {
        quote: "“You're gonna need a bigger boat.”",
        character: "— Jaws"
    },

    {
        quote: "“E.T. phone home.”",
        character: "— E.T. the Extra-Terrestrial"
    },

    {
        quote: "“Mogambo khush hua!”",
        character: "— Mr. India"
    },

    {
        quote: "“Kitne aadmi the?”",
        character: "— Sholay"
    },

    {
        quote: "“Jo darr gaya, samjho marr gaya.”",
        character: "— Sholay"
    },

    {
        quote: "“Basanti, in kutton ke saamne mat nachna.”",
        character: "— Sholay"
    },

    {
        quote: "“Bade bade deshon mein aisi chhoti chhoti baatein hoti rehti hain.”",
        character: "— Dilwale Dulhania Le Jayenge"
    },

    {
        quote: "“Palat... Palat... Palat!”",
        character: "— Dilwale Dulhania Le Jayenge"
    },

    {
        quote: "“Don ko pakadna mushkil hi nahi, namumkin hai.”",
        character: "— Don"
    },

    {
        quote: "“Picture abhi baaki hai mere dost.”",
        character: "— Om Shanti Om"
    },

    {
        quote: "“All is well.”",
        character: "— 3 Idiots"
    },

    {
        quote: "“Jaa Simran, jee le apni zindagi.”",
        character: "— Dilwale Dulhania Le Jayenge"
    },

    {
        quote: "“Mere Karan Arjun aayenge.”",
        character: "— Karan Arjun"
    },

    {
        quote: "“Tension lene ka nahi, sirf dene ka.”",
        character: "— Munna Bhai M.B.B.S."
    },

    {
        quote: "“How's the josh?”",
        character: "— Uri: The Surgical Strike"
    },

    {
        quote: "“Main apni favorite hoon.”",
        character: "— Jab We Met"
    },

    {
        quote: "“Zindagi badi honi chahiye, lambi nahi.”",
        character: "— Anand"
    }

];


/* GET THE DIALOGUE ELEMENTS */

const marvelQuote =
    document.getElementById("marvelQuote");

const marvelCharacter =
    document.getElementById("marvelCharacter");


/* START WITH A RANDOM DIALOGUE */

let currentMarvelQuote =
    Math.floor(
        Math.random() * marvelQuotes.length
    );


/* SHOW RANDOM DIALOGUE WHEN WEBSITE OPENS */

marvelQuote.textContent =
    marvelQuotes[currentMarvelQuote].quote;

marvelCharacter.textContent =
    marvelQuotes[currentMarvelQuote].character;


/* CHANGE THE DIALOGUE */

function changeMarvelQuote() {

    marvelQuote.classList.add(
        "quote-changing"
    );

    marvelCharacter.classList.add(
        "quote-changing"
    );


    setTimeout(

        function () {

            let newQuote;


            /* AVOID SHOWING THE SAME DIALOGUE TWICE */

            do {

                newQuote =

                    Math.floor(

                        Math.random()

                        *

                        marvelQuotes.length

                    );

            }

            while (

                newQuote ===
                currentMarvelQuote

            );


            currentMarvelQuote =
                newQuote;


            marvelQuote.textContent =

                marvelQuotes[
                    currentMarvelQuote
                ].quote;


            marvelCharacter.textContent =

                marvelQuotes[
                    currentMarvelQuote
                ].character;


            marvelQuote.classList.remove(
                "quote-changing"
            );

            marvelCharacter.classList.remove(
                "quote-changing"
            );

        },

        400

    );

}


/* CHANGE EVERY 5 SECONDS */

setInterval(

    changeMarvelQuote,

    5000

);
/* =========================================
   FLOP CORN MOVIE RELEASE CALENDAR 📅
========================================= */

const calendarGrid =
    document.getElementById("calendarGrid");

const calendarMonth =
    document.getElementById("calendarMonth");

const previousMonth =
    document.getElementById("previousMonth");

const nextMonth =
    document.getElementById("nextMonth");

const calendarMovies =
    document.getElementById("calendarMovies");

const calendarMoviesTitle =
    document.getElementById("calendarMoviesTitle");


/* CURRENT CALENDAR MONTH */

let calendarDate =
    new Date();


/* STORE MOVIES BY RELEASE DATE */

let releaseMoviesByDate = {};


/* =========================================
   "NOT REALLY RELEASING IN INDIA" HEURISTIC
   Mirrors looksLikeMislabeledAdultTitle in
   schedule.js. TMDB's include_adult flag mostly
   only catches hardcore content — it does NOT
   reliably flag Korean/Japanese softcore erotic
   dramas, which often show up with a fake/loose
   region=IN release_date entry even though they
   never actually release here. Those titles are
   almost always tagged with ONLY Romance and/or
   Drama and nothing else, and have very few votes.
   We filter those out here too so the homepage
   calendar matches the Schedule page.
========================================= */

const CALENDAR_SOFTCORE_ONLY_GENRES = new Set([10749, 18]); // Romance, Drama

function calendarLooksLikeMislabeledAdultTitle(movie) {

    if (movie.original_language !== "ko" && movie.original_language !== "ja") {
        return false;
    }

    const genres = movie.genre_ids || [];

    const onlySoftcoreGenres =
        genres.length > 0 &&
        genres.every((g) => CALENDAR_SOFTCORE_ONLY_GENRES.has(g));

    const lowVotes = (movie.vote_count || 0) < 20;

    return onlySoftcoreGenres && lowVotes;

}


/* =========================================
   CREATE CALENDAR
========================================= */

async function createMovieCalendar() {

    if (
        !calendarGrid ||
        !calendarMonth
    ) {
        return;
    }


    const year =
        calendarDate.getFullYear();

    const month =
        calendarDate.getMonth();


    calendarMonth.textContent =

        new Intl.DateTimeFormat(

            "en-US",

            {
                month: "long",
                year: "numeric"
            }

        ).format(calendarDate);


    calendarGrid.innerHTML = `

        <p class="search-message">

            <i class="fa-solid fa-spinner fa-spin"></i>

            Loading movie releases...

        </p>

    `;


    await getCalendarMovieReleases(

        year,

        month

    );


    displayCalendar(

        year,

        month

    );

}


/* =========================================
   GET MOVIE RELEASES FROM TMDB
========================================= */

async function getCalendarMovieReleases(
    year,
    month
) {

    releaseMoviesByDate = {};

    const firstDate =
        `${year}-${String(month + 1).padStart(2, "0")}-01`;

    const finalDay =
        new Date(
            year,
            month + 1,
            0
        ).getDate();

    const lastDate =
        `${year}-${String(month + 1).padStart(2, "0")}-${String(finalDay).padStart(2, "0")}`;


    try {

        const allMovies = [];


        /*
        GET MOVIES RELEASING
        DURING THIS MONTH
        */

        for (
            let page = 1;
            page <= 5;
            page++
        ) {

            const calendarURL =

                `${BASE_URL}/discover/movie`

                +

                `?api_key=${API_KEY}`

                +

                `&language=en-US`

                +

                `&region=IN`

                +

                `&with_release_type=2|3`

                +

                `&release_date.gte=${firstDate}`

                +

                `&release_date.lte=${lastDate}`

                +

                `&sort_by=popularity.desc`

                +

                `&include_adult=false`

                +

                `&page=${page}`;


            const response =

                await fetch(
                    calendarURL
                );


            if (!response.ok) {

                throw new Error(

                    "India movie releases could not load"

                );

            }


            const movieData =

                await response.json();


            allMovies.push(

                ...movieData.results

            );


            if (

                page >=
                movieData.total_pages

            ) {

                break;

            }

        }


        /*
        REMOVE DUPLICATE MOVIES
        */

        const uniqueMovies =

            Array.from(

                new Map(

                    allMovies

                        .filter(
                            (movie) =>
                                !BLOCKED_MOVIE_IDS.has(movie.id)
                                && !calendarLooksLikeMislabeledAdultTitle(movie)
                        )

                        .map(

                        movie => [

                            movie.id,

                            movie

                        ]

                    )

                ).values()

            );


        /*
        ADD MOVIES TO THEIR
        INDIA RELEASE DATE
        */

        uniqueMovies.forEach(

            movie => {


                if (

                    !movie.release_date

                ) {

                    return;

                }


                const movieDate =

                    movie.release_date;


                if (

                    movieDate < firstDate

                    ||

                    movieDate > lastDate

                ) {

                    return;

                }


                if (

                    !releaseMoviesByDate[

                        movieDate

                    ]

                ) {

                    releaseMoviesByDate[

                        movieDate

                    ] = [];

                }


                releaseMoviesByDate[

                    movieDate

                ].push(movie);

            }

        );

    }


    catch (error) {

        console.error(

            "India movie calendar error:",

            error

        );

    }

}
/* =========================================
   DISPLAY CALENDAR DATES
========================================= */

function displayCalendar(

    year,

    month

) {

    calendarGrid.innerHTML = "";


    const firstDay =

        new Date(

            year,

            month,

            1

        ).getDay();


    const totalDays =

        new Date(

            year,

            month + 1,

            0

        ).getDate();


    /* EMPTY BOXES BEFORE FIRST DATE */

    for (

        let emptyDay = 0;

        emptyDay < firstDay;

        emptyDay++

    ) {

        const emptyBox =

            document.createElement(

                "div"

            );


        emptyBox.className =

            "calendar-day empty";


        calendarGrid.appendChild(

            emptyBox

        );

    }


    /* CREATE MONTH DATES */

    for (

        let day = 1;

        day <= totalDays;

        day++

    ) {


        const fullDate =

            `${year}-${String(

                month + 1

            ).padStart(2, "0")}-${String(

                day

            ).padStart(2, "0")}`;


        const dateButton =

            document.createElement(

                "button"

            );


        dateButton.className =

            "calendar-day";


        dateButton.textContent =

            day;
            dateButton.style.setProperty(

    "--calendar-position",

    day

);


        /* HIGHLIGHT TODAY */

        const today =

            new Date();


        if (

            day === today.getDate()

            &&

            month === today.getMonth()

            &&

            year === today.getFullYear()

        ) {

            dateButton.classList.add(

                "today"

            );

        }


        /* SHOW DOT IF MOVIES EXIST */

        if (

            releaseMoviesByDate[

                fullDate

            ]

        ) {

            dateButton.classList.add(

                "has-movie"

            );

        }


        /* OPEN MOVIES WHEN DATE IS CLICKED */

        dateButton.addEventListener(

            "click",

            function () {


                document

                    .querySelectorAll(

                        ".calendar-day"

                    )

                    .forEach(

                        calendarDay =>

                            calendarDay

                            .classList

                            .remove(

                                "selected"

                            )

                    );


                dateButton.classList.add(

                    "selected"

                );


                showCalendarMovies(

                    fullDate

                );

            }

        );


        calendarGrid.appendChild(

            dateButton

        );

    }

}


/* =========================================
   SHOW MOVIES FOR SELECTED DATE
========================================= */

function showCalendarMovies(

    selectedDate

) {

    const movies =

        releaseMoviesByDate[

            selectedDate

        ]

        || [];


    const readableDate =

        new Date(

            selectedDate

            +

            "T00:00:00"

        ).toLocaleDateString(

            "en-IN",

            {

                day: "numeric",

                month: "long",

                year: "numeric"

            }

        );


    calendarMoviesTitle.textContent =

        `Movies releasing on ${readableDate} 🍿`;


    if (

        movies.length === 0

    ) {

        calendarMovies.innerHTML = `

            <p class="search-message">

                No movie releases found

                for this date. 🎬

            </p>

        `;


        return;

    }


    displayMovies(

        movies,

        calendarMovies

    );

}


/* =========================================
   PREVIOUS MONTH
========================================= */

function changeCalendarMonth(offset) {

    // Always move from the first of the month. Calling setMonth() on the
    // 29th-31st makes JavaScript overflow into the following month (for
    // example 31 March -> 1 May instead of April).
    calendarDate.setDate(1);

    calendarDate.setMonth(

        calendarDate.getMonth()

        +

        offset

    );


    createMovieCalendar();

}


if (previousMonth) {

    previousMonth.addEventListener(

        "click",

        function () {

            changeCalendarMonth(-1);

        }

    );

}


/* =========================================
   NEXT MONTH
========================================= */

if (nextMonth) {

    nextMonth.addEventListener(

        "click",

        function () {

            changeCalendarMonth(1);

        }

    );

}


/* START CALENDAR */

createMovieCalendar();
/* =========================================
   LIVE CURSOR SPOTLIGHT ✨
========================================= */

document.addEventListener(

    "mousemove",

    function (event) {

        document.body.style.setProperty(

            "--mouse-x",

            `${event.clientX}px`

        );


        document.body.style.setProperty(

            "--mouse-y",

            `${event.clientY}px`

        );

    }

);
document.addEventListener("DOMContentLoaded", () => {

    const btn = document.getElementById("moreFeaturesBtn");
    const features = document.getElementById("mobile-features");

    if (btn && features) {

        btn.addEventListener("click", () => {

            features.classList.toggle("show");

            if (features.classList.contains("show")) {
                btn.innerHTML =
                '<i class="fa-solid fa-minus"></i> Less Features';
            } else {
                btn.innerHTML =
                '<i class="fa-solid fa-plus"></i> More Features';
            }

        });

    }

    // ===== iOS: swap the Android .apk download for
    //       "Add to Home Screen" install instructions =====

    const isIOS =
        /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

    const downloadBtn = document.getElementById("downloadAppButton");
    const downloadBtnText = document.getElementById("downloadAppButtonText");
    const iosOverlay = document.getElementById("iosInstallOverlay");
    const iosClose = document.getElementById("iosInstallClose");

    if (isIOS && downloadBtn) {

        downloadBtn.removeAttribute("download");
        downloadBtn.setAttribute("href", "#");

        downloadBtn.querySelector("i").className = "fa-brands fa-apple";

        if (downloadBtnText) {
            downloadBtnText.textContent = "Add to Home Screen";
        }

        downloadBtn.addEventListener("click", (event) => {
            event.preventDefault();
            if (iosOverlay) {
                iosOverlay.classList.add("show");
            }
        });

    }

    if (iosClose && iosOverlay) {
        iosClose.addEventListener("click", () => {
            iosOverlay.classList.remove("show");
        });
    }

    if (iosOverlay) {
        iosOverlay.addEventListener("click", (event) => {
            if (event.target === iosOverlay) {
                iosOverlay.classList.remove("show");
            }
        });
    }

});