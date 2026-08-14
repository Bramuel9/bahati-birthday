import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";
import { collectCoverage, instrumentSource } from "./coverage.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

const htmlSource = readFileSync(join(rootDir, "index.html"), "utf8");
const scriptPath = join(rootDir, "js", "script.js");
const scriptSource = instrumentSource(readFileSync(scriptPath, "utf8"), scriptPath);

const SCRIPT_TAG = /<script src="js\/script\.js"><\/script>/;

/**
 * Deterministic replacement for setTimeout / setInterval / Date inside jsdom.
 */
function createClock(startTime) {
    let currentTime = startTime;
    let nextId = 1;

    const tasks = new Map();

    function schedule(callback, delay, repeat) {
        const id = nextId++;

        tasks.set(id, {
            callback,
            delay: Math.max(0, Number(delay) || 0),
            repeat,
            dueAt: currentTime + Math.max(0, Number(delay) || 0)
        });

        return id;
    }

    function clear(id) {
        tasks.delete(id);
    }

    function nextDueTask(limit) {
        let due = null;

        for (const [id, task] of tasks) {
            if (task.dueAt > limit) continue;

            if (!due || task.dueAt < due.task.dueAt || (task.dueAt === due.task.dueAt && id < due.id)) {
                due = { id, task };
            }
        }

        return due;
    }

    return {
        get now() {
            return currentTime;
        },
        setTime(time) {
            currentTime = time;
        },
        setTimeout: (callback, delay) => schedule(callback, delay, false),
        setInterval: (callback, delay) => schedule(callback, delay, true),
        clearTimeout: clear,
        clearInterval: clear,
        /** Advances time, running every callback that becomes due. */
        advance(ms) {
            const limit = currentTime + ms;

            let due = nextDueTask(limit);

            while (due) {
                currentTime = due.task.dueAt;

                if (due.task.repeat) {
                    due.task.dueAt = currentTime + due.task.delay;
                } else {
                    tasks.delete(due.id);
                }

                due.task.callback();

                due = nextDueTask(limit);
            }

            currentTime = limit;
        },
        pendingCount() {
            return tasks.size;
        }
    };
}

/**
 * Loads index.html into jsdom, stubs the browser APIs the page relies on and
 * then evaluates js/script.js in the page's global scope, so that the
 * top-level functions become accessible on `window`.
 *
 * @param {object} [options]
 * @param {number|string|Date} [options.now] initial page time
 * @param {number} [options.innerWidth]
 * @param {boolean} [options.reducedMotion]
 * @param {number} [options.random] fixed value returned by Math.random
 * @param {boolean} [options.intersectionObserver] install an IntersectionObserver stub
 * @param {boolean} [options.canPlayMusic] whether audio.play() resolves
 * @param {(html: string) => string} [options.transformHtml] tweak the markup before parsing
 */
export function loadPage(options = {}) {
    const {
        now = "2026-08-20T12:00:00.000Z",
        innerWidth = 1200,
        reducedMotion = false,
        random = 0.5,
        intersectionObserver = false,
        canPlayMusic = true,
        transformHtml = html => html
    } = options;

    const html = transformHtml(htmlSource).replace(SCRIPT_TAG, "");

    const dom = new JSDOM(html, {
        url: "http://localhost/",
        runScripts: "dangerously"
    });

    const { window } = dom;

    const clock = createClock(new Date(now).getTime());
    const RealDate = window.Date;

    class FakeDate extends RealDate {
        constructor(...args) {
            if (args.length === 0) {
                super(clock.now);
                return;
            }

            super(...args);
        }

        static now() {
            return clock.now;
        }
    }

    window.Date = FakeDate;
    window.setTimeout = clock.setTimeout;
    window.setInterval = clock.setInterval;
    window.clearTimeout = clock.clearTimeout;
    window.clearInterval = clock.clearInterval;

    window.Math.random = () => random;

    const scrollCalls = [];
    window.scrollTo = (...args) => scrollCalls.push(args);

    const animationFrames = [];
    window.requestAnimationFrame = callback => {
        animationFrames.push(callback);
        return animationFrames.length;
    };

    const logs = [];
    window.console.log = (...args) => logs.push(args.join(" "));

    const observed = [];
    let observerCallback = null;
    let unobserved = [];

    if (intersectionObserver) {
        window.IntersectionObserver = class {
            constructor(callback, observerOptions) {
                observerCallback = callback;
                this.options = observerOptions;
            }

            observe(element) {
                observed.push(element);
            }

            unobserve(element) {
                unobserved.push(element);
            }

            disconnect() {}
        };
    } else {
        delete window.IntersectionObserver;
    }

    window.matchMedia = query => ({
        media: query,
        matches: query.includes("prefers-reduced-motion") ? reducedMotion : false,
        addEventListener() {},
        removeEventListener() {}
    });

    Object.defineProperty(window, "innerWidth", {
        value: innerWidth,
        configurable: true,
        writable: true
    });

    const audio = window.document.getElementById("birthdayMusic");
    const playCalls = [];

    if (audio) {
        let paused = true;

        Object.defineProperty(audio, "paused", {
            get: () => paused,
            configurable: true
        });

        audio.play = () => {
            playCalls.push("play");

            if (!canPlayMusic) {
                return Promise.reject(new Error("blocked"));
            }

            paused = false;
            return Promise.resolve();
        };

        audio.pause = () => {
            playCalls.push("pause");
            paused = true;
        };
    }

    window.eval(scriptSource);

    collectCoverage(window);

    return {
        dom,
        window,
        document: window.document,
        clock,
        logs,
        scrollCalls,
        playCalls,
        audio,
        /** Runs (and clears) every queued requestAnimationFrame callback. */
        flushAnimationFrames() {
            const queued = animationFrames.splice(0, animationFrames.length);
            queued.forEach(callback => callback(clock.now));
        },
        observer: {
            get callback() {
                return observerCallback;
            },
            observed,
            get unobserved() {
                return unobserved;
            },
            reset() {
                unobserved = [];
            }
        }
    };
}
