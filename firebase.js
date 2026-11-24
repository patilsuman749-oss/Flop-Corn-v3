/* =====================================
   FLOP CORN 🍿 FIREBASE
===================================== */

import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";


import {
    getAuth,
    GoogleAuthProvider,
    signInWithPopup,
    signInWithCredential,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";


import {
    getFirestore,
    collection,
    getCountFromServer,
    addDoc,
    query,
    where,
    orderBy,
    limit,
    onSnapshot,
    serverTimestamp,
    doc,
    getDoc,
    getDocs,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

/* =====================================
   FIREBASE CONFIG
===================================== */

const firebaseConfig = {

    apiKey:
        "AIzaSyDN_re8pXnNjCBdIx3yKIvbksEiyG4kPLM",

    authDomain:
        "flop-corn.firebaseapp.com",

    projectId:
        "flop-corn",

    storageBucket:
        "flop-corn.firebasestorage.app",

    messagingSenderId:
        "950178590730",

    appId:
        "1:950178590730:web:33aa6cf8035311949e6ff3",

    measurementId:
        "G-658KPKGSWM"

};


const app =
    initializeApp(firebaseConfig);


export const auth =
    getAuth(app);


export const db =
    getFirestore(app);


export {
    signOut,
    onAuthStateChanged,
    collection,
    getDocs,
    getCountFromServer,
    query,
    where,
    orderBy,
    limit,
    doc,
    getDoc
};

const provider =
    new GoogleAuthProvider();

/*
 * Native Android APK bridge:
 * Google Sign-In is completed by Android's Google Sign-In SDK.
 * The resulting ID token is exchanged with Firebase Web Auth here.
 * Regular browsers continue using signInWithPopup().
 */
window.__flopCornGoogleLogin = async (idToken) => {
    try {
        const credential = GoogleAuthProvider.credential(idToken);
        await signInWithCredential(auth, credential);
    } catch (error) {
        console.error("Native Google login / Firebase credential error:", error);
        alert((error.code || "auth/error") + "\\n\\n" + error.message);
    }
};


/* =====================================
   BUTTONS
===================================== */

const signInButton =

    document.getElementById(
        "signInButton"
    )

    ||

    document.getElementById(
        "loginButton"
    );


/* =====================================
   GOOGLE LOGIN
===================================== */

if (signInButton) {

    signInButton.addEventListener(

        "click",

        async () => {


            /* PROFILE MENU IS HANDLED
               BY APP.JS */

            if (auth.currentUser) {

                return;

            }


            try {

                // Android WebView cannot reliably complete Firebase popup OAuth.
                // Use the native Android Google Sign-In bridge when present.
                if (window.AndroidGoogleAuth && window.AndroidGoogleAuth.signIn) {
                    window.AndroidGoogleAuth.signIn();
                } else {
                    await signInWithPopup(auth, provider);
                }

            }


            catch (error) {

                console.error(

                    "Google login error:",

                    error

                );


                alert(

                    error.code +

                    "\n\n" +

                    error.message

                );

            }

        }

    );

}


/* =====================================
   LOGIN STATE
===================================== */

onAuthStateChanged(

    auth,

    (user) => {


        if (!signInButton) {

            return;

        }


        if (user) {

            // Build the avatar with DOM APIs so a photo URL can never be
            // interpreted as markup, and fall back locally when it fails.
            signInButton.replaceChildren();

            const avatar = document.createElement("img");

            avatar.alt = "Profile";
            avatar.style.cssText =
                "width:30px;height:30px;border-radius:50%;object-fit:cover;";

            avatar.onerror = () => {
                avatar.onerror = null;
                avatar.src = "assets/images/flopcorn-logo.png";
            };

            avatar.src = user.photoURL || "assets/images/flopcorn-logo.png";

            signInButton.appendChild(avatar);

        }


        else {

            signInButton.innerHTML = `
                <i class="fa-brands fa-google"></i>
                <span>Sign in</span>
            `;

        }

    }

);


