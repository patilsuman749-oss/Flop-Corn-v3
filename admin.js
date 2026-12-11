import {
    auth,
    db,
    onAuthStateChanged,
    doc,
    getDoc,
    collection,
    getDocs
} from "./firebase.js";

import { escapeHtml } from "./collections.js";

const ADMIN_EMAILS = [
    "patilsuman749@gmail.com",
    "fcbayernmunich2010@gmail.com"
];

const FALLBACK_AVATAR = "assets/images/flopcorn-logo.png";

onAuthStateChanged(auth, async (user) => {

    if (!user) {
        window.location.href = "index.html";
        return;
    }

    try {

        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists() || !ADMIN_EMAILS.includes(user.email)) {
            window.location.href = "index.html";
            return;
        }

        document.getElementById("loading").style.display = "none";
        document.getElementById("adminPanel").style.display = "block";

        // Both dashboard numbers come from the same reviews collection.
        await Promise.all([
            loadUsers(),
            loadReviewStats()
        ]);

    } catch (error) {

        console.error("Admin setup failed:", error);
        window.location.href = "index.html";

    }

});

async function loadUsers() {

    const usersSnapshot = await getDocs(collection(db, "users"));
    const table = document.getElementById("usersTable");

    table.innerHTML = "";

    document.getElementById("userCount").textContent = usersSnapshot.size;

    usersSnapshot.forEach((userDoc) => {

        const user = userDoc.data();

        const photoUrl = user.photoURL || FALLBACK_AVATAR;

        // Usernames and emails are stored by users, so escape them before
        // inserting them into the table.
        table.innerHTML += `
            <tr>
                <td>
                    <img
                        src="${escapeHtml(photoUrl)}"
                        onerror="this.onerror=null;this.src='${FALLBACK_AVATAR}'"
                        style="width:45px;height:45px;border-radius:50%;object-fit:cover;"
                    >
                </td>

                <td>${escapeHtml(user.username || "-")}</td>

                <td>${escapeHtml(user.email || "-")}</td>

                <td>-</td>

            </tr>
        `;

    });

}

async function loadReviewStats() {

    const reviewsSnapshot = await getDocs(collection(db, "reviews"));

    // Duplicate reviews from retried submits should not inflate the
    // dashboard: count one review per user per movie.
    const uniqueReviews = new Set();
    const uniqueMovies = new Set();

    reviewsSnapshot.forEach((reviewDoc) => {

        const review = reviewDoc.data();

        if (!review.movieId) {
            return;
        }

        const reviewerKey =
            review.userId ||
            review.userEmail ||
            reviewDoc.id;

        uniqueReviews.add(
            `${String(review.movieId)}|${reviewerKey}`
        );
        uniqueMovies.add(String(review.movieId));

    });

    document.getElementById("reviewCount").textContent =
        uniqueReviews.size;

    document.getElementById("movieCount").textContent = uniqueMovies.size;

}

function updateTime() {
    document.getElementById("currentTime").textContent =
        new Date().toLocaleTimeString();
}

updateTime();
setInterval(updateTime, 1000);
