/* =========================================
   FLOP CORN — OWNER ACCOUNTS
   Only these Google accounts can moderate
   (delete) other people's reviews.
========================================= */

export const ADMIN_EMAILS = [
    "patilsuman749@gmail.com",
    "fcbayernmunich2010@gmail.com"
];

export function isAdminEmail(email) {
    return ADMIN_EMAILS.includes(
        String(email || "").trim().toLowerCase()
    );
}

export function isAdminUser(user) {
    return Boolean(user && isAdminEmail(user.email));
}
