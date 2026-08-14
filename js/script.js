
// =========================================
// BIRTHDAY MODE
// =========================================

// =========================================
// BIRTHDAY MODE + MIDNIGHT REVEAL
// =========================================

const birthdayReveal = byId("birthdayReveal");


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

const intro = byId("intro");
const music = byId("birthdayMusic");
const musicToggle = byId("musicToggle");


function setMusicToggle(playing, label) {

    if (!musicToggle) return;

    musicToggle.classList.toggle("playing", playing);

    musicToggle.innerHTML =
        `♫ <span>${label}</span>`;

}


async function playMusic(pauseLabel, blockedMessage) {

    if (!music) return;

    try {

        await music.play();

        setMusicToggle(true, pauseLabel);

    } catch (error) {

        console.log(blockedMessage);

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

    playMusic(
        "Pause our song",
        "Music playback was blocked."
    );

}


// =========================
// MUSIC PLAY / PAUSE
// =========================

if (musicToggle && music) {

    musicToggle.addEventListener("click", () => {

        if (music.paused) {

            playMusic(
                "Pause the song",
                "Unable to play music."
            );

        } else {

            music.pause();

            setMusicToggle(false, "Play our song");

        }

    });

}


// =========================
// COUNTDOWN
// =========================

const target = new Date("2026-08-22T00:00:00");

const countdownParts = [
    {
        element: byId("cd-days"),
        ms: 1000 * 60 * 60 * 24
    },
    {
        element: byId("cd-hours"),
        ms: 1000 * 60 * 60,
        modulo: 24
    },
    {
        element: byId("cd-mins"),
        ms: 1000 * 60,
        modulo: 60
    },
    {
        element: byId("cd-secs"),
        ms: 1000,
        modulo: 60
    }
];


function updateCountdown() {

    const now = new Date();

    let diff = target - now;

    if (diff < 0) {
        diff = 0;
    }


    countdownParts.forEach(part => {

        const total = diff / part.ms;

        const value = part.modulo
            ? total % part.modulo
            : total;

        setText(
            part.element,
            pad(Math.floor(value))
        );

    });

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

const sparkleBox = byId("sparkles");


const reducedMotion = prefersReducedMotion();


if (!reducedMotion) {

    spawnParticles(sparkleBox, {
        count: responsiveCount(14, 26),
        className: "sparkle",
        style: sparkle => {

            const size = randomBetween(1.5, 3.5);

            sparkle.style.left =
                randomBetween(0, 100) + "vw";

            sparkle.style.top =
                randomBetween(60, 100) + "vh";

            sparkle.style.animationDuration =
                randomBetween(10, 24) + "s";

            sparkle.style.animationDelay =
                randomBetween(0, 10) + "s";

            sparkle.style.width = size + "px";

            sparkle.style.height = size + "px";

        }
    });

}


// =========================
// FLOATING HEARTS
// =========================

const hearts = byId("hearts");


if (!reducedMotion) {

    spawnParticles(hearts, {
        count: responsiveCount(8, 15),
        className: "heart",
        content: "♥",
        style: heart => {

            heart.style.left =
                randomBetween(0, 100) + "vw";

            heart.style.animationDelay =
                randomBetween(0, 10) + "s";

            heart.style.animationDuration =
                randomBetween(8, 16) + "s";

            heart.style.fontSize =
                randomBetween(12, 24) + "px";

        }
    });

}


// =========================
// CANDLE
// =========================

const candle = byId("candleWrap");

const wishMessage = byId("wishMessage");

const hint = byId("candleHint");

const burst = byId("wishBurst");


let blown = false;


function createBurst() {

    if (!burst) return;


    burst.innerHTML = "";


    const particleCount = 20;


    spawnParticles(burst, {
        count: particleCount,
        className: "wish-particle",
        style: (particle, index) => {

            const angle =
                (Math.PI * 2 * index) /
                particleCount;

            const distance =
                randomBetween(40, 100);

            const x =
                Math.cos(angle) * distance;

            const y =
                Math.sin(angle) * distance - 20;

            particle.style.setProperty(
                "--tx",
                `translate(${x}px, ${y}px)`
            );

            particle.style.animationDelay =
                randomBetween(0, 0.15) + "s";

        }
    });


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


onActivate(candle, blowCandle);


// =========================
// SECRET MESSAGE
// =========================

function showSecret() {

    const secret = byId("secret");


    if (!secret) return;


    if (secret.style.display === "block") {

        secret.style.display = "none";

    } else {

        secret.style.display = "block";

    }

}