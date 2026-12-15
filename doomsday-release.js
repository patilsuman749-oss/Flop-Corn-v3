/* =========================================================
   FLOP CORN — AVENGERS: DOOMSDAY COUNTDOWN
   Targets the Indian premiere: 17 December 2026, 12:00 AM IST.
========================================================= */

(function () {
    "use strict";

    var countdown = document.getElementById("doomsdayCountdown");
    if (!countdown) {
        return;
    }

    var feature = document.querySelector(".doomsday-feature");
    var label = document.getElementById("doomsdayCountdownLabel");
    var fields = {
        days: countdown.querySelector('[data-dd="days"]'),
        hours: countdown.querySelector('[data-dd="hours"]'),
        minutes: countdown.querySelector('[data-dd="minutes"]'),
        seconds: countdown.querySelector('[data-dd="seconds"]')
    };

    // 17 Dec 2026, 00:00 India Standard Time (UTC+5:30).
    var releaseTime = new Date("2026-12-17T00:00:00+05:30").getTime();
    var intervalId = null;

    function pad(value) {
        return String(value).padStart(2, "0");
    }

    function setField(name, value) {
        if (fields[name]) {
            fields[name].textContent = pad(value);
        }
    }

    function showLive() {
        setField("days", 0);
        setField("hours", 0);
        setField("minutes", 0);
        setField("seconds", 0);

        if (feature) {
            feature.classList.add("doomsday-live");
        }

        if (label) {
            label.innerHTML = '<i class="fa-solid fa-circle-check"></i> NOW IN CINEMAS';
        }

        if (intervalId) {
            window.clearInterval(intervalId);
            intervalId = null;
        }
    }

    function tick() {
        var remaining = releaseTime - Date.now();

        if (remaining <= 0) {
            showLive();
            return;
        }

        var totalSeconds = Math.floor(remaining / 1000);
        var days = Math.floor(totalSeconds / 86400);
        var hours = Math.floor((totalSeconds % 86400) / 3600);
        var minutes = Math.floor((totalSeconds % 3600) / 60);
        var seconds = totalSeconds % 60;

        setField("days", days);
        setField("hours", hours);
        setField("minutes", minutes);
        setField("seconds", seconds);
    }

    tick();

    if (!feature || !feature.classList.contains("doomsday-live")) {
        intervalId = window.setInterval(tick, 1000);
    }
})();
