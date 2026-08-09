
// =========================================
// BIRTHDAY MODE
// =========================================

// =========================================
// BIRTHDAY MODE + MIDNIGHT REVEAL
// =========================================

const birthdayReveal =
    document.getElementById("birthdayReveal");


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


checkBirthdayMode();


setInterval(
    checkBirthdayMode,
    60 * 1000
);

// =========================
// INTRO + MUSIC
// =========================

const intro = document.getElementById("intro");
const music = document.getElementById("birthdayMusic");
const musicToggle = document.getElementById("musicToggle");


async function startMusic() {

    if (!music) return;

    try {

        await music.play();

        if (musicToggle) {

            musicToggle.classList.add("playing");

            musicToggle.innerHTML =
                "♫ <span>Pause our song</span>";

        }

    } catch (error) {

        console.log("Music playback was blocked.");

    }

}


function openSurprise() {

    if (intro) {
        intro.classList.add("hide");
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    startMusic();

}


// =========================
// MUSIC PLAY / PAUSE
// =========================

if (musicToggle && music) {

    musicToggle.addEventListener("click", async () => {

        if (music.paused) {

            try {

                await music.play();

                musicToggle.classList.add("playing");

                musicToggle.innerHTML =
                    "♫ <span>Pause the song</span>";

            } catch (error) {

                console.log("Unable to play music.");

            }

        } else {

            music.pause();

            musicToggle.classList.remove("playing");

            musicToggle.innerHTML =
                "♫ <span>Play our song</span>";

        }

    });

}


// =========================
// COUNTDOWN
// =========================

const target = new Date("2026-08-22T00:00:00");

const daysEl = document.getElementById("cd-days");
const hoursEl = document.getElementById("cd-hours");
const minsEl = document.getElementById("cd-mins");
const secsEl = document.getElementById("cd-secs");


function pad(num) {

    return String(num).padStart(2, "0");

}


function updateCountdown() {

    const now = new Date();

    let diff = target - now;

    if (diff < 0) {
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


updateCountdown();

setInterval(updateCountdown, 1000);


// =========================
// SCROLL REVEAL
// =========================

const revealElements =
    document.querySelectorAll(".reveal");


if ("IntersectionObserver" in window) {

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

} else {

    revealElements.forEach(element => {

        element.classList.add("in");

    });

}


// =========================
// SPARKLES
// =========================

const sparkleBox =
    document.getElementById("sparkles");


const prefersReducedMotion =
    window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


if (sparkleBox && !prefersReducedMotion) {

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

}


// =========================
// FLOATING HEARTS
// =========================

const hearts =
    document.getElementById("hearts");


if (hearts && !prefersReducedMotion) {

    const heartCount =
        window.innerWidth < 700 ? 8 : 15;


    for (let i = 0; i < heartCount; i++) {

        const heart =
            document.createElement("div");


        heart.className = "heart";

        heart.innerHTML = "♥";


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

}


// =========================
// CANDLE
// =========================

const candle =
    document.getElementById("candleWrap");


const wishMessage =
    document.getElementById("wishMessage");


const hint =
    document.getElementById("candleHint");


const burst =
    document.getElementById("wishBurst");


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


    createBurst();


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
        document.getElementById("secret");


    if (!secret) return;


    if (secret.style.display === "block") {

        secret.style.display = "none";

    } else {

        secret.style.display = "block";

    }

}