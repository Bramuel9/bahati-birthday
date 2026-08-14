import { defineConfig } from "vitest/config";

// The page compares local calendar dates, so tests run in a fixed timezone.
process.env.TZ = "UTC";

export default defineConfig(({ mode }) => {
    // Enabled by `npm run coverage`, which runs vitest with `--mode coverage`.
    const coverage = mode === "coverage" ? "true" : "false";

    process.env.COVERAGE = coverage;

    return {
        test: {
            environment: "node",
            include: ["tests/**/*.test.js"],
            setupFiles: ["tests/setup.js"],
            globalSetup: ["tests/coverage-report.js"],
            env: {
                COVERAGE: coverage
            }
        }
    };
});
