import { describe, expect, it } from "vitest";
import { loadPage } from "./helpers/loadPage.js";

function readCountdown(document) {
    return {
        days: document.getElementById("cd-days").textContent,
        hours: document.getElementById("cd-hours").textContent,
        mins: document.getElementById("cd-mins").textContent,
        secs: document.getElementById("cd-secs").textContent
    };
}

describe("pad", () => {
    it("pads single digit numbers to two characters", () => {
        const { window } = loadPage();

        expect(window.pad(0)).toBe("00");
        expect(window.pad(7)).toBe("07");
    });

    it("leaves numbers with two or more digits untouched", () => {
        const { window } = loadPage();

        expect(window.pad(23)).toBe("23");
        expect(window.pad(365)).toBe("365");
    });
});

describe("countdown", () => {
    it("renders the remaining time on load", () => {
        // 2 days, 3 hours, 4 minutes and 5 seconds before the target.
        const { document } = loadPage({ now: "2026-08-19T20:55:55" });

        expect(readCountdown(document)).toEqual({
            days: "02",
            hours: "03",
            mins: "04",
            secs: "05"
        });
    });

    it("counts down every second", () => {
        const { document, clock } = loadPage({ now: "2026-08-21T23:59:57" });

        expect(readCountdown(document)).toMatchObject({ secs: "03" });

        clock.advance(1000);
        expect(readCountdown(document)).toMatchObject({ secs: "02" });

        clock.advance(2000);
        expect(readCountdown(document)).toEqual({
            days: "00",
            hours: "00",
            mins: "00",
            secs: "00"
        });
    });

    it("clamps to zero once the birthday has arrived", () => {
        const { document } = loadPage({ now: "2026-09-01T10:00:00" });

        expect(readCountdown(document)).toEqual({
            days: "00",
            hours: "00",
            mins: "00",
            secs: "00"
        });
    });

    it("does not throw when the countdown elements are missing", () => {
        expect(() =>
            loadPage({
                transformHtml: html => html.replace(/id="cd-(days|hours|mins|secs)"/g, "")
            })
        ).not.toThrow();
    });
});
