export declare const DOWNLOAD_INDEX_SCHEMA_VERSION: 1;
export declare const DOWNLOAD_REPORT_SCHEMA_VERSION: 1;
export declare const RENAMER_REPORT_SCHEMA_VERSION: 1;
export declare const VIEWER_INDEX_SCHEMA_VERSION: 1;

export declare const DOWNLOAD_INDEX_FILE: "download-index.json";
export declare const DOWNLOAD_REPORT_FILE: "download-report.json";
export declare const RENAMER_REPORT_FILE: "renamer-report.json";
export declare const VIEWER_INDEX_FILE: "viewer-index.json";

export declare const ENERGY_CODES: readonly [
  "GRA",
  "FIR",
  "WAT",
  "LIG",
  "PSY",
  "FIG",
  "DAR",
  "MET",
];

export type EnergyCode = (typeof ENERGY_CODES)[number];

export declare const ENERGY_CODE_SET: Set<string>;

export declare const SET_CODE_REGEX: RegExp;
export declare const NUMERIC_CARD_REGEX: RegExp;
export declare const CARD_FILENAME_REGEX: RegExp;
export declare const MAIN_IMAGE_REGEX: RegExp;

export declare function isValidSetCode(setCode: string): boolean;
export declare function isValidCardNumber(cardNumber: string): boolean;

export interface CardEntry {
  detailsUrl: string;
  imageUrl: string;
}

export interface DownloadIndex {
  version: typeof DOWNLOAD_INDEX_SCHEMA_VERSION;
  url: string;
  createdAt: string;
  cards: CardEntry[];
}

export interface ReportError {
  url: string;
  error: string;
}

export interface DownloadReport {
  version: typeof DOWNLOAD_REPORT_SCHEMA_VERSION;
  createdAt: string;
  total: number;
  downloaded: number;
  errors: ReportError[];
}

export interface CropBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FileReportEntry {
  originalFile: string;
  renamedTo: string | null;
  set_code: string;
  card_number: string;
  crop_box: CropBox;
  rotation_deg: number;
  confidence: number;
  needs_review: boolean;
}

export interface RenamerReport {
  version: typeof RENAMER_REPORT_SCHEMA_VERSION;
  createdAt: string;
  files: FileReportEntry[];
}

export interface IndexItem {
  file: string;
  label: string;
}

export interface IndexSection {
  id: string;
  title: string;
  items: IndexItem[];
}

export interface ViewerIndex {
  version: typeof VIEWER_INDEX_SCHEMA_VERSION;
  generatedAt: string;
  cover: string | null;
  sections: IndexSection[];
}
