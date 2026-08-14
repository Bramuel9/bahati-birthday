import { describe, expect, it } from "vitest";
import { loadPage } from "./helpers/loadPage.js";

function pressKey(element, window, key) {
    const event = new window.KeyboardEvent("keydown", {
        key,
        bubbles: true,
        cancelable: true
    });

    element.dispatchEvent(event);

    return event;
}

describe("blowCandle", () => {
    it("blows out the candle, hides the hint and reveals the wish", () => {
        const { document, clock } = loadPage();

        const candle = document.getElementById("candleWrap");
        const hint = document.getElementById("candleHint");
        const wish = document.getElementById("wishMessage");

        candle.click();

        expect(candle.classList.contains("blown")).toBe(true);
        expect(hint.style.opacity).toBe("0");
        expect(wish.classList.contains("show")).toBe(false);

        clock.advance(400);

        expect(wish.classList.contains("show")).toBe(true);
    });

    it("ignores repeated clicks", () => {
        const { document, clock } = loadPage();

        const candle = document.getElementById("candleWrap");
        const burst = document.getElementById("wishBurst");

        candle.click();
        clock.advance(400);

        const particlesAfterFirstClick = burst.children.length;

        candle.click();
        candle.click();

        expect(burst.children.length).toBe(particlesAfterFirstClick);
        expect(clock.pendingCount()).toBe(2); // only the two page intervals remain
    });

    it("works when the candle, hint and wish elements are missing", () => {
        const { window, document, clock } = loadPage({
            transformHtml: html =>
                html
                    .replace('id="candleWrap"', "")
                    .replace('id="candleHint"', "")
                    .replace('id="wishMessage"', "")
        });

        expect(() => window.blowCandle()).not.toThrow();
        clock.advance(400);

        expect(document.getElementById("wishBurst").children.length).toBe(20);
    });

    it("can be blown out with the keyboard", () => {
        const { window, document } = loadPage();

        const candle = document.getElementById("candleWrap");

        const event = pressKey(candle, window, "Enter");

        expect(candle.classList.contains("blown")).toBe(true);
        expect(event.defaultPrevented).toBe(true);
    });

    it("treats the space key as a blow too", () => {
        const { window, document } = loadPage();

        const candle = document.getElementById("candleWrap");

        const event = pressKey(candle, window, " ");

        expect(candle.classList.contains("blown")).toBe(true);
        expect(event.defaultPrevented).toBe(true);
    });

    it("ignores other keys", () => {
        const { window, document } = loadPage();

        const candle = document.getElementById("candleWrap");

        const event = pressKey(candle, window, "a");

        expect(candle.classList.contains("blown")).toBe(false);
        expect(event.defaultPrevented).toBe(false);
    });
});

describe("createBurst", () => {
    it("creates a ring of animated particles and activates the burst", () => {
        const { window, document, flushAnimationFrames } = loadPage({ random: 0 });

        const burst = document.getElementById("wishBurst");

        window.createBurst();

        expect(burst.children.length).toBe(20);
        expect(burst.classList.contains("active")).toBe(false);

        flushAnimationFrames();

        expect(burst.classList.contains("active")).toBe(true);

        const particles = [...burst.children];

        particles.forEach(particle => {
            expect(particle.className).toBe("wish-particle");
            expect(particle.style.getPropertyValue("--tx")).toMatch(/^translate\(-?[\d.e-]+px, -?[\d.e-]+px\)$/);
            expect(particle.style.animationDelay).toBe("0s");
        });

        // With Math.random() === 0 the first particle travels 40px to the right.
        expect(particles[0].style.getPropertyValue("--tx")).toBe("translate(40px, -20px)");
    });

    it("replaces the particles of a previous burst", () => {
        const { window, document } = loadPage();

        const burst = document.getElementById("wishBurst");

        window.createBurst();
        window.createBurst();

        expect(burst.children.length).toBe(20);
    });

    it("does nothing when the burst container is missing", () => {
        const { window } = loadPage({
            transformHtml: html => html.replace('id="wishBurst"', "")
        });

        expect(() => window.createBurst()).not.toThrow();
    });
});
