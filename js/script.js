
// =========================================
// ERROR REPORTING HELPERS
// =========================================

function reportError(context, error) {

    console.error(
        `[birthday] ${context}:`,
        error
    );

}


function reportMissingElement(id, feature) {

    console.warn(
        `[birthday] Element "#${id}" was not found, ` +
        `so ${feature} is disabled.`
    );

}


function getElement(id, feature) {

    const element =
        document.getElementById(id);


    if (!element) {

        reportMissingElement(id, feature);

    }


    return element;

}


/*
 * Every feature below is initialised through
 * this helper so a failure in one of them is
 * reported instead of silently stopping the
 * rest of the page from working.
 */

function safeInit(feature, init) {

    try {

        init();

    } catch (error) {

        reportError(
            `${feature} failed to initialise`,
            error
        );

    }

}


/*
 * A repeating task that keeps running after a
 * failure would flood the console, so it is
 * stopped once it has failed a few times in a
 * row and the failure is reported.
 */

function safeInterval(feature, task, delay) {

    let failures = 0;


    const id = setInterval(() => {

        try {

            task();

            failures = 0;

        } catch (error) {

            failures++;

            reportError(
                `${feature} update failed ` +
                `(attempt ${failures})`,
                error
            );


            if (failures >= 3) {

                clearInterval(id);

                reportError(
                    `${feature} was stopped after ` +
                    "repeated failures",
                    error
                );

            }

        }

    }, delay);


    return id;

}


window.addEventListener("error", event => {

    reportError(
        "Uncaught error",
        event.error || event.message
    );

});


window.addEventListener(
    "unhandledrejection",
    event => {

        reportError(
            "Unhandled promise rejection",
            event.reason
        );

    }
);


// =========================================
// MOTION PREFERENCE
// =========================================

function prefersReducedMotion() {

    try {

        return (
            typeof window.matchMedia === "function" &&
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
        );

    } catch (error) {

        reportError(
            "Could not read the motion preference",
            error
        );


        return false;

    }

}


const reducedMotion = prefersReducedMotion();


// =========================================
// BIRTHDAY MODE + MIDNIGHT REVEAL
// =========================================

let birthdayActivated = false;


function checkBirthdayMode() {

    const now = new Date();

    const birthdayYear = 2026;
    const birthdayMonth = 7; // August
    const birthdayDay = 22;


    const isBirthday =
        now.getFullYear() === birthdayYear &&
        now.getMonth() === birthdayMonth &&
        now.getDate() === birthdayDay;


    if (isBirthday) {

        document.body.classList.add(
            "birthday-mode"
        );


        /*
         * Only show the cinematic reveal
         * once during this page session.
         */

        if (!birthdayActivated) {

            birthdayActivated = true;

            document.body.classList.add(
                "birthday-reveal-active"
            );


            /*
             * Remove the cinematic screen
             * after the animation has played.
             */

            setTimeout(() => {

                document.body.classList.remove(
                    "birthday-reveal-active"
                );

            }, 6500);

        }

    } else {

        document.body.classList.remove(
            "birthday-mode"
        );

    }

}


safeInit("Birthday mode", () => {

    checkBirthdayMode();

    safeInterval(
        "Birthday mode",
        checkBirthdayMode,
        60 * 1000
    );

});


// =========================
// INTRO + MUSIC
// =========================

const intro = getElement("intro", "the intro screen");

const music = getElement("birthdayMusic", "the music");

const musicToggle =
    getElement("musicToggle", "the music button");


let musicUnavailable = false;


function setMusicToggleState(state) {

    if (!musicToggle) return;


    if (state === "playing") {

        musicToggle.classList.add("playing");

        musicToggle.innerHTML =
            "♫ <span>Pause our song</span>";

        musicToggle.setAttribute(
            "aria-label",
            "Pause birthday music"
        );

    } else if (state === "unavailable") {

        musicToggle.classList.remove("playing");

        musicToggle.disabled = true;

        musicToggle.innerHTML =
            "♫ <span>Song unavailable</span>";

        musicToggle.setAttribute(
            "aria-label",
            "Birthday music could not be loaded"
        );

    } else if (state === "blocked") {

        musicToggle.classList.remove("playing");

        musicToggle.innerHTML =
            "♫ <span>Tap to play our song</span>";

        musicToggle.setAttribute(
            "aria-label",
            "Play birthday music"
        );

    } else {

        musicToggle.classList.remove("playing");

        musicToggle.innerHTML =
            "♫ <span>Play our song</span>";

        musicToggle.setAttribute(
            "aria-label",
            "Play birthday music"
        );

    }

}


/*
 * A missing or unplayable audio file only
 * surfaces through these events, so the button
 * is updated to say the song cannot be played
 * instead of looking like it does nothing.
 */

if (music) {

    music.addEventListener("error", () => {

        musicUnavailable = true;

        reportError(
            "Birthday music could not be loaded",
            music.error ||
            new Error("Unknown media error")
        );

        setMusicToggleState("unavailable");

    });


    const source =
        music.querySelector("source");


    if (source) {

        source.addEventListener("error", () => {

            musicUnavailable = true;

            reportError(
                "Birthday music source could not " +
                "be loaded",
                new Error(
                    `Failed to load ${source.getAttribute("src")}`
                )
            );

            setMusicToggleState("unavailable");

        });

    }

}


async function startMusic() {

    if (!music || musicUnavailable) {

        return false;

    }


    try {

        await music.play();

        setMusicToggleState("playing");

        return true;

    } catch (error) {

        /*
         * Autoplay restrictions are expected, so
         * they are reported to the visitor through
         * the button rather than as a page error.
         */

        if (error && error.name === "NotAllowedError") {

            console.info(
                "[birthday] Autoplay was blocked, " +
                "waiting for a tap on the music button."
            );

            setMusicToggleState("blocked");

        } else {

            reportError("Music playback failed", error);

            setMusicToggleState("paused");

        }


        return false;

    }

}


function scrollToTop() {

    try {

        window.scrollTo({
            top: 0,
            behavior: reducedMotion ? "auto" : "smooth"
        });

    } catch (error) {

        reportError(
            "Smooth scrolling is unsupported, " +
            "falling back to an instant scroll",
            error
        );

        window.scrollTo(0, 0);

    }

}


function openSurprise() {

    if (intro) {

        intro.classList.add("hide");

    }


    scrollToTop();


    startMusic().catch(error => {

        reportError("Could not start the music", error);

    });

}


// =========================
// MUSIC PLAY / PAUSE
// =========================

if (musicToggle && music) {

    musicToggle.addEventListener("click", async () => {

        try {

            if (music.paused) {

                if (musicUnavailable) {

                    setMusicToggleState("unavailable");

                    return;

                }


                await music.play();

                setMusicToggleState("playing");

            } else {

                music.pause();

                setMusicToggleState("paused");

            }

        } catch (error) {

            reportError(
                "Could not toggle the music",
                error
            );

            setMusicToggleState("paused");

        }

    });

}


// =========================
// COUNTDOWN
// =========================

const target = new Date("2026-08-22T00:00:00");

const daysEl = getElement("cd-days", "the countdown");
const hoursEl = getElement("cd-hours", "the countdown");
const minsEl = getElement("cd-mins", "the countdown");
const secsEl = getElement("cd-secs", "the countdown");


function pad(num) {

    if (!Number.isFinite(num)) {

        return "--";

    }


    return String(num).padStart(2, "0");

}


function updateCountdown() {

    const now = new Date();

    let diff = target - now;

    /*
     * A non finite difference means the target
     * date is unusable, and pad() then renders
     * placeholders instead of "NaN".
     */

    if (Number.isFinite(diff) && diff < 0) {

        diff = 0;

    }


    const days =
        Math.floor(
            diff / (1000 * 60 * 60 * 24)
        );


    const hours =
        Math.floor(
            (diff / (1000 * 60 * 60)) % 24
        );


    const mins =
        Math.floor(
            (diff / (1000 * 60)) % 60
        );


    const secs =
        Math.floor(
            (diff / 1000) % 60
        );


    if (daysEl) {
        daysEl.textContent = pad(days);
    }

    if (hoursEl) {
        hoursEl.textContent = pad(hours);
    }

    if (minsEl) {
        minsEl.textContent = pad(mins);
    }

    if (secsEl) {
        secsEl.textContent = pad(secs);
    }

}


safeInit("Countdown", () => {

    if (!Number.isFinite(target.getTime())) {

        throw new Error(
            "The countdown target date is invalid"
        );

    }


    updateCountdown();

    safeInterval("Countdown", updateCountdown, 1000);

});


// =========================
// SCROLL REVEAL
// =========================

const revealElements =
    document.querySelectorAll(".reveal");


function revealAll() {

    revealElements.forEach(element => {

        element.classList.add("in");

    });

}


safeInit("Scroll reveal", () => {

    if (!("IntersectionObserver" in window)) {

        revealAll();

        return;

    }


    try {

        const observer =
            new IntersectionObserver(
                entries => {

                    entries.forEach(entry => {

                        if (entry.isIntersecting) {

                            entry.target.classList.add("in");

                            observer.unobserve(entry.target);

                        }

                    });

                },
                {
                    threshold: 0.15
                }
            );


        revealElements.forEach(element => {

            observer.observe(element);

        });

    } catch (error) {

        /*
         * The sections must stay readable even if
         * the observer cannot be used.
         */

        reportError(
            "Scroll reveal is unavailable, " +
            "showing every section",
            error
        );

        revealAll();

    }

});


// =========================
// SPARKLES
// =========================

safeInit("Sparkles", () => {

    const sparkleBox =
        getElement("sparkles", "the sparkles");


    if (!sparkleBox || reducedMotion) return;


    const sparkleCount =
        window.innerWidth < 700 ? 14 : 26;


    for (let i = 0; i < sparkleCount; i++) {

        const sparkle =
            document.createElement("div");


        sparkle.className = "sparkle";


        sparkle.style.left =
            Math.random() * 100 + "vw";


        sparkle.style.top =
            (60 + Math.random() * 40) + "vh";


        sparkle.style.animationDuration =
            (10 + Math.random() * 14) + "s";


        sparkle.style.animationDelay =
            Math.random() * 10 + "s";


        const size =
            1.5 + Math.random() * 2;


        sparkle.style.width =
            size + "px";


        sparkle.style.height =
            size + "px";


        sparkleBox.appendChild(sparkle);

    }

});


// =========================
// FLOATING HEARTS
// =========================

safeInit("Floating hearts", () => {

    const hearts =
        getElement("hearts", "the floating hearts");


    if (!hearts || reducedMotion) return;


    const heartCount =
        window.innerWidth < 700 ? 8 : 15;


    for (let i = 0; i < heartCount; i++) {

        const heart =
            document.createElement("div");


        heart.className = "heart";

        heart.textContent = "♥";


        heart.style.left =
            Math.random() * 100 + "vw";


        heart.style.animationDelay =
            Math.random() * 10 + "s";


        heart.style.animationDuration =
            (8 + Math.random() * 8) + "s";


        heart.style.fontSize =
            (12 + Math.random() * 12) + "px";


        hearts.appendChild(heart);

    }

});


// =========================
// MEMORY PHOTOS
// =========================

/*
 * A photo that fails to load leaves an empty
 * card, so the card is given a caption instead.
 */

safeInit("Memory photos", () => {

    const photos =
        document.querySelectorAll(".memory-card img");


    photos.forEach(photo => {

        function handleFailure() {

            photo.classList.add("img-missing");

            reportError(
                "Memory photo could not be loaded",
                new Error(
                    `Failed to load ${photo.getAttribute("src")}`
                )
            );

        }


        photo.addEventListener("error", handleFailure);


        if (photo.complete && photo.naturalWidth === 0) {

            handleFailure();

        }

    });

});


// =========================
// CANDLE
// =========================

const candle =
    getElement("candleWrap", "the candle");


const wishMessage =
    getElement("wishMessage", "the wish message");


const hint =
    getElement("candleHint", "the candle hint");


const burst =
    getElement("wishBurst", "the wish burst");


let blown = false;


function createBurst() {

    if (!burst) return;


    burst.innerHTML = "";


    const particleCount = 20;


    for (
        let i = 0;
        i < particleCount;
        i++
    ) {

        const particle =
            document.createElement("div");


        particle.className =
            "wish-particle";


        const angle =
            (Math.PI * 2 * i) /
            particleCount;


        const distance =
            40 + Math.random() * 60;


        const x =
            Math.cos(angle) * distance;


        const y =
            Math.sin(angle) * distance - 20;


        particle.style.setProperty(
            "--tx",
            `translate(${x}px, ${y}px)`
        );


        particle.style.animationDelay =
            Math.random() * 0.15 + "s";


        burst.appendChild(particle);

    }


    requestAnimationFrame(() => {

        burst.classList.add("active");

    });

}


function blowCandle() {

    if (blown) return;

    blown = true;


    if (candle) {

        candle.classList.add("blown");

    }


    if (hint) {

        hint.style.opacity = "0";

    }


    /*
     * The wish must still appear even if the
     * particle burst cannot be built.
     */

    try {

        createBurst();

    } catch (error) {

        reportError("Wish burst failed", error);

    }


    setTimeout(() => {

        if (wishMessage) {

            wishMessage.classList.add("show");

        }

    }, 400);

}


if (candle) {

    candle.addEventListener(
        "click",
        blowCandle
    );


    candle.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {

                event.preventDefault();

                blowCandle();

            }

        }
    );

}


// =========================
// SECRET MESSAGE
// =========================

function showSecret() {

    const secret =
        getElement("secret", "the secret message");


    if (!secret) return;


    if (secret.style.display === "block") {

        secret.style.display = "none";

    } else {

        secret.style.display = "block";

    }

}
