import { describe, expect, it } from "vitest";
import { loadPage } from "./helpers/loadPage.js";

const BIRTHDAY = "2026-08-22T09:00:00";
const BEFORE_BIRTHDAY = "2026-08-21T23:59:00";
const AFTER_BIRTHDAY = "2026-08-23T00:30:00";
const WRONG_YEAR = "2025-08-22T09:00:00";

describe("birthday mode", () => {
    it("enables birthday mode and the cinematic reveal on the birthday", () => {
        const { document } = loadPage({ now: BIRTHDAY });

        expect(document.body.classList.contains("birthday-mode")).toBe(true);
        expect(document.body.classList.contains("birthday-reveal-active")).toBe(true);
    });

    it("removes the cinematic reveal after the animation has played", () => {
        const { document, clock } = loadPage({ now: BIRTHDAY });

        clock.advance(6499);
        expect(document.body.classList.contains("birthday-reveal-active")).toBe(true);

        clock.advance(1);
        expect(document.body.classList.contains("birthday-reveal-active")).toBe(false);
        expect(document.body.classList.contains("birthday-mode")).toBe(true);
    });

    it("stays off before the birthday", () => {
        const { document } = loadPage({ now: BEFORE_BIRTHDAY });

        expect(document.body.classList.contains("birthday-mode")).toBe(false);
        expect(document.body.classList.contains("birthday-reveal-active")).toBe(false);
    });

    it("stays off after the birthday", () => {
        const { document } = loadPage({ now: AFTER_BIRTHDAY });

        expect(document.body.classList.contains("birthday-mode")).toBe(false);
    });

    it("stays off on the same day of a different year", () => {
        const { document } = loadPage({ now: WRONG_YEAR });

        expect(document.body.classList.contains("birthday-mode")).toBe(false);
    });

    it("turns birthday mode on when midnight passes while the page is open", () => {
        const { document, clock } = loadPage({ now: "2026-08-21T23:59:30" });

        expect(document.body.classList.contains("birthday-mode")).toBe(false);

        clock.advance(60 * 1000);

        expect(document.body.classList.contains("birthday-mode")).toBe(true);
        expect(document.body.classList.contains("birthday-reveal-active")).toBe(true);
    });

    it("turns birthday mode off once the day is over", () => {
        const { document, clock } = loadPage({ now: "2026-08-22T23:59:30" });

        expect(document.body.classList.contains("birthday-mode")).toBe(true);

        clock.advance(60 * 1000);

        expect(document.body.classList.contains("birthday-mode")).toBe(false);
    });

    it("plays the cinematic reveal only once per page session", () => {
        const { document, clock } = loadPage({ now: BIRTHDAY });

        clock.advance(6500);
        expect(document.body.classList.contains("birthday-reveal-active")).toBe(false);

        // Several more polls of the interval must not replay the reveal.
        clock.advance(5 * 60 * 1000);

        expect(document.body.classList.contains("birthday-mode")).toBe(true);
        expect(document.body.classList.contains("birthday-reveal-active")).toBe(false);
    });
});
