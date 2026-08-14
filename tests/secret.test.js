import { describe, expect, it } from "vitest";
import { loadPage } from "./helpers/loadPage.js";

describe("showSecret", () => {
    it("shows the hidden secret message", () => {
        const { window, document } = loadPage();

        const secret = document.getElementById("secret");

        window.showSecret();

        expect(secret.style.display).toBe("block");
    });

    it("toggles the secret message back off", () => {
        const { window, document } = loadPage();

        const secret = document.getElementById("secret");

        window.showSecret();
        window.showSecret();

        expect(secret.style.display).toBe("none");

        window.showSecret();

        expect(secret.style.display).toBe("block");
    });

    it("does nothing when the secret element is missing", () => {
        const { window } = loadPage({
            transformHtml: html => html.replace('id="secret"', "")
        });

        expect(() => window.showSecret()).not.toThrow();
    });
});
