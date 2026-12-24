import type { ErrorObject, ValidateFunction } from "ajv";
import type {
  DownloadIndex,
  DownloadReport,
  RenamerReport,
  ViewerIndex,
} from "./index.d.ts";

export declare const validateDownloadIndex: ValidateFunction<DownloadIndex>;
export declare const validateDownloadReport: ValidateFunction<DownloadReport>;
export declare const validateRenamerReport: ValidateFunction<RenamerReport>;
export declare const validateViewerIndex: ValidateFunction<ViewerIndex>;

export declare function formatValidationErrors(
  errors: ErrorObject[] | null | undefined,
): string;
