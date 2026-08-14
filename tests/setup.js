import { afterAll } from "vitest";
import { flushCoverage } from "./helpers/coverage.js";

afterAll(() => {
    flushCoverage();
});
