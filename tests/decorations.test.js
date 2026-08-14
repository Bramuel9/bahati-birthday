import { describe, expect, it } from "vitest";
import { loadPage } from "./helpers/loadPage.js";

describe("sparkles", () => {
    it("fills the sparkle layer on wide screens", () => {
        const { document } = loadPage({ innerWidth: 1200, random: 0.5 });

        const sparkles = document.getElementById("sparkles");

        expect(sparkles.children.length).toBe(26);

        const sparkle = sparkles.children[0];

        expect(sparkle.className).toBe("sparkle");
        expect(sparkle.style.left).toBe("50vw");
        expect(sparkle.style.top).toBe("80vh");
        expect(sparkle.style.animationDuration).toBe("17s");
        expect(sparkle.style.animationDelay).toBe("5s");
        expect(sparkle.style.width).toBe("2.5px");
        expect(sparkle.style.height).toBe("2.5px");
    });

    it("uses a smaller amount of sparkles on narrow screens", () => {
        const { document } = loadPage({ innerWidth: 699 });

        expect(document.getElementById("sparkles").children.length).toBe(14);
    });

    it("draws no sparkles when reduced motion is preferred", () => {
        const { document } = loadPage({ reducedMotion: true });

        expect(document.getElementById("sparkles").children.length).toBe(0);
    });

    it("does not throw when the sparkle layer is missing", () => {
        expect(() =>
            loadPage({
                transformHtml: html => html.replace('id="sparkles"', "")
            })
        ).not.toThrow();
    });
});

describe("floating hearts", () => {
    it("fills the heart layer on wide screens", () => {
        const { document } = loadPage({ innerWidth: 1200, random: 0.5 });

        const hearts = document.getElementById("hearts");

        expect(hearts.children.length).toBe(15);

        const heart = hearts.children[0];

        expect(heart.className).toBe("heart");
        expect(heart.innerHTML).toBe("♥");
        expect(heart.style.left).toBe("50vw");
        expect(heart.style.animationDelay).toBe("5s");
        expect(heart.style.animationDuration).toBe("12s");
        expect(heart.style.fontSize).toBe("18px");
    });

    it("uses a smaller amount of hearts on narrow screens", () => {
        const { document } = loadPage({ innerWidth: 699 });

        expect(document.getElementById("hearts").children.length).toBe(8);
    });

    it("draws no hearts when reduced motion is preferred", () => {
        const { document } = loadPage({ reducedMotion: true });

        expect(document.getElementById("hearts").children.length).toBe(0);
    });
});

describe("scroll reveal", () => {
    it("observes every reveal element when IntersectionObserver is available", () => {
        const { document, observer } = loadPage({ intersectionObserver: true });

        const revealElements = [...document.querySelectorAll(".reveal")];

        expect(revealElements.length).toBeGreaterThan(0);
        expect(observer.observed).toEqual(revealElements);
        expect(revealElements.every(element => element.classList.contains("in"))).toBe(false);
    });

    it("reveals an element once it intersects and then stops observing it", () => {
        const { document, observer } = loadPage({ intersectionObserver: true });

        const [first, second] = document.querySelectorAll(".reveal");

        observer.callback([
            { target: first, isIntersecting: true },
            { target: second, isIntersecting: false }
        ]);

        expect(first.classList.contains("in")).toBe(true);
        expect(second.classList.contains("in")).toBe(false);
        expect(observer.unobserved).toEqual([first]);
    });

    it("reveals everything immediately when IntersectionObserver is unsupported", () => {
        const { document } = loadPage({ intersectionObserver: false });

        const revealElements = [...document.querySelectorAll(".reveal")];

        expect(revealElements.length).toBeGreaterThan(0);
        expect(revealElements.every(element => element.classList.contains("in"))).toBe(true);
    });
});
