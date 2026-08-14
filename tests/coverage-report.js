import { existsSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import libCoverage from "istanbul-lib-coverage";
import libReport from "istanbul-lib-report";
import reports from "istanbul-reports";
import { COVERAGE_TMP_DIR } from "./helpers/coverage.js";

/**
 * Global setup that merges the per-worker coverage recorded while the page
 * script ran inside jsdom and turns it into a report. Only active for
 * `npm run coverage`.
 */
export function setup() {
    if (process.env.COVERAGE !== "true") return () => {};

    rmSync(COVERAGE_TMP_DIR, { recursive: true, force: true });

    return () => {
        if (!existsSync(COVERAGE_TMP_DIR)) {
            console.warn("No coverage data was recorded.");
            return;
        }

        const coverageMap = libCoverage.createCoverageMap({});

        for (const file of readdirSync(COVERAGE_TMP_DIR)) {
            const chunks = JSON.parse(readFileSync(join(COVERAGE_TMP_DIR, file), "utf8"));

            chunks.forEach(chunk => coverageMap.merge(chunk));
        }

        const context = libReport.createContext({
            dir: "coverage",
            coverageMap
        });

        reports.create("text", { skipEmpty: false }).execute(context);
        reports.create("html").execute(context);
        reports.create("lcovonly").execute(context);

        rmSync(COVERAGE_TMP_DIR, { recursive: true, force: true });
    };
}
