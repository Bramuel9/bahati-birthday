import { describe, expect, it } from "vitest";
import { loadPage } from "./helpers/loadPage.js";

/** Lets the promise chain inside the click handler settle. */
async function flushPromises() {
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
}

describe("startMusic", () => {
    it("plays the song and switches the toggle into the playing state", async () => {
        const { window, document, playCalls } = loadPage();

        await window.startMusic();

        expect(playCalls).toEqual(["play"]);

        const toggle = document.getElementById("musicToggle");

        expect(toggle.classList.contains("playing")).toBe(true);
        expect(toggle.innerHTML).toContain("Pause our song");
    });

    it("keeps the toggle idle and logs when playback is blocked", async () => {
        const { window, document, logs } = loadPage({ canPlayMusic: false });

        await window.startMusic();

        const toggle = document.getElementById("musicToggle");

        expect(toggle.classList.contains("playing")).toBe(false);
        expect(logs).toContain("Music playback was blocked.");
    });

    it("plays even when the toggle button is missing", async () => {
        const { window, playCalls } = loadPage({
            transformHtml: html => html.replace('id="musicToggle"', "")
        });

        await window.startMusic();

        expect(playCalls).toEqual(["play"]);
    });

    it("does nothing when the audio element is missing", async () => {
        const { window, playCalls } = loadPage({
            transformHtml: html => html.replace('id="birthdayMusic"', "")
        });

        await expect(window.startMusic()).resolves.toBeUndefined();
        expect(playCalls).toEqual([]);
    });
});

describe("openSurprise", () => {
    it("hides the intro, scrolls to the top and starts the music", async () => {
        const { window, document, scrollCalls, playCalls } = loadPage();

        const intro = document.getElementById("intro");

        expect(intro.classList.contains("hide")).toBe(false);

        window.openSurprise();
        await flushPromises();

        expect(intro.classList.contains("hide")).toBe(true);
        expect(scrollCalls).toEqual([[{ top: 0, behavior: "smooth" }]]);
        expect(playCalls).toEqual(["play"]);
    });

    it("still scrolls and starts music when the intro is missing", async () => {
        const { window, scrollCalls, playCalls } = loadPage({
            transformHtml: html => html.replace('id="intro"', "")
        });

        expect(() => window.openSurprise()).not.toThrow();
        await flushPromises();

        expect(scrollCalls).toHaveLength(1);
        expect(playCalls).toEqual(["play"]);
    });
});

describe("music toggle button", () => {
    it("plays the paused song and shows the pause label", async () => {
        const { document, playCalls } = loadPage();

        const toggle = document.getElementById("musicToggle");

        toggle.click();
        await flushPromises();

        expect(playCalls).toEqual(["play"]);
        expect(toggle.classList.contains("playing")).toBe(true);
        expect(toggle.innerHTML).toContain("Pause the song");
    });

    it("pauses a playing song and shows the play label", async () => {
        const { document, playCalls } = loadPage();

        const toggle = document.getElementById("musicToggle");

        toggle.click();
        await flushPromises();

        toggle.click();
        await flushPromises();

        expect(playCalls).toEqual(["play", "pause"]);
        expect(toggle.classList.contains("playing")).toBe(false);
        expect(toggle.innerHTML).toContain("Play our song");
    });

    it("logs and stays idle when the browser blocks playback", async () => {
        const { document, logs } = loadPage({ canPlayMusic: false });

        const toggle = document.getElementById("musicToggle");

        toggle.click();
        await flushPromises();

        expect(toggle.classList.contains("playing")).toBe(false);
        expect(logs).toContain("Unable to play music.");
    });
});
