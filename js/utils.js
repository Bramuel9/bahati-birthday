// =========================
// SHARED UTILITIES
// =========================

/*
 * Small helpers shared across the page scripts.
 * Attached to window so they stay usable from
 * plain <script> tags without a bundler.
 */

function byId(id) {

    return document.getElementById(id);

}


function setText(element, text) {

    if (element) {
        element.textContent = text;
    }

}


function pad(num, length = 2) {

    return String(num).padStart(length, "0");

}


function randomBetween(min, max) {

    return min + Math.random() * (max - min);

}


function prefersReducedMotion() {

    return window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

}


/*
 * Spawns `count` decorative elements inside
 * `container`. `style` receives each element so
 * callers can randomise their own properties.
 */

function spawnParticles(container, options) {

    if (!container) return;


    const {
        count,
        className,
        content,
        style
    } = options;


    for (let i = 0; i < count; i++) {

        const particle =
            document.createElement("div");


        particle.className = className;


        if (content) {
            particle.innerHTML = content;
        }


        if (style) {
            style(particle, i);
        }


        container.appendChild(particle);

    }

}


/*
 * Number of decorations to render, reduced on
 * narrow screens.
 */

function responsiveCount(smallScreen, largeScreen) {

    return window.innerWidth < 700
        ? smallScreen
        : largeScreen;

}


function onActivate(element, handler) {

    if (!element) return;


    element.addEventListener("click", handler);


    element.addEventListener("keydown", event => {

        if (
            event.key === "Enter" ||
            event.key === " "
        ) {

            event.preventDefault();

            handler(event);

        }

    });

}


window.byId = byId;
window.setText = setText;
window.pad = pad;
window.randomBetween = randomBetween;
window.prefersReducedMotion = prefersReducedMotion;
window.spawnParticles = spawnParticles;
window.responsiveCount = responsiveCount;
window.onActivate = onActivate;
