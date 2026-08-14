import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { createInstrumenter } from "istanbul-lib-instrument";

export const COVERAGE_TMP_DIR = ".coverage-tmp";

const enabled = process.env.COVERAGE === "true";

const instrumenter = enabled
    ? createInstrumenter({
          esModules: false,
          coverageVariable: "__coverage__",
          compact: false
      })
    : null;

const collected = [];

/**
 * Instruments the page script so that executing it inside jsdom records
 * line/branch coverage. Without coverage enabled the source is returned as is.
 */
export function instrumentSource(code, filename) {
    if (!instrumenter) return code;

    return instrumenter.instrumentSync(code, filename);
}

export function collectCoverage(window) {
    if (!enabled) return;

    if (window.__coverage__) {
        collected.push(window.__coverage__);
    }
}

/** Writes the coverage gathered by this worker so it can be merged later. */
export function flushCoverage() {
    if (!enabled || collected.length === 0) return;

    mkdirSync(COVERAGE_TMP_DIR, { recursive: true });

    writeFileSync(
        join(COVERAGE_TMP_DIR, `${randomUUID()}.json`),
        JSON.stringify(collected)
    );

    collected.length = 0;
}
