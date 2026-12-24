export const DOWNLOAD_INDEX_SCHEMA_VERSION = 1;
export const DOWNLOAD_REPORT_SCHEMA_VERSION = 1;
export const RENAMER_REPORT_SCHEMA_VERSION = 1;
export const VIEWER_INDEX_SCHEMA_VERSION = 1;

export const DOWNLOAD_INDEX_FILE = "download-index.json";
export const DOWNLOAD_REPORT_FILE = "download-report.json";
export const RENAMER_REPORT_FILE = "renamer-report.json";
export const VIEWER_INDEX_FILE = "viewer-index.json";

export const ENERGY_CODES = Object.freeze([
  "GRA",
  "FIR",
  "WAT",
  "LIG",
  "PSY",
  "FIG",
  "DAR",
  "MET",
]);

export const ENERGY_CODE_SET = new Set(ENERGY_CODES);

export const SET_CODE_REGEX = /^[A-Za-z0-9]{2,6}$/;
export const NUMERIC_CARD_REGEX = /^\d{3}$/;

const ENERGY_CODE_PATTERN = ENERGY_CODES.join("|");
const CARD_BASENAME_PATTERN = `(?:[A-Za-z0-9]{2,6}-(?:\\d{3}|${ENERGY_CODE_PATTERN})|${ENERGY_CODE_PATTERN})`;

// from download filenames
export const CARD_FILENAME_REGEX = new RegExp(`^${CARD_BASENAME_PATTERN}\\.[^.]+$`);

// will be converted manually to webp
export const MAIN_IMAGE_REGEX = new RegExp(`^${CARD_BASENAME_PATTERN}\\.webp$`);

export function isValidSetCode(setCode) {
  return SET_CODE_REGEX.test(setCode);
}

export function isValidCardNumber(cardNumber) {
  return NUMERIC_CARD_REGEX.test(cardNumber) || ENERGY_CODE_SET.has(cardNumber);
}
