import { CoverageReport } from "monocart-coverage-reports";
import { coverageOptions } from "./coverage";

export default async () => {
  await new CoverageReport(coverageOptions).generate();
};
