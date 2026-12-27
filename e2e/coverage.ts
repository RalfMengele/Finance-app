import { CoverageReport, type CoverageReportOptions } from "monocart-coverage-reports";

/** Which lines of the frontend the browser tests run, reported for the files in frontend/src. */
export const coverageOptions: CoverageReportOptions = {
  outputDir: "coverage",
  // The folder also holds the backend's report.
  clean: false,
  cacheDir: "/tmp/coverage-cache",
  logging: "error",
  reports: [["lcovonly", { file: "frontend.lcov" }]],
  entryFilter: (entry) => entry.url.includes("/assets/"),
  sourceFilter: (path) => /(^|\/)src\/.*\.tsx?$/.test(path),
};

export default async () => new CoverageReport(coverageOptions).cleanCache();
