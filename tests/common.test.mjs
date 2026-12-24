import assert from "node:assert/strict";
import test from "node:test";
import {
  CARD_FILENAME_REGEX,
  DOWNLOAD_INDEX_FILE,
  DOWNLOAD_INDEX_SCHEMA_VERSION,
  DOWNLOAD_REPORT_FILE,
  DOWNLOAD_REPORT_SCHEMA_VERSION,
  ENERGY_CODE_SET,
  ENERGY_CODES,
  isValidCardNumber,
  isValidSetCode,
  MAIN_IMAGE_REGEX,
  NUMERIC_CARD_REGEX,
  RENAMER_REPORT_FILE,
  RENAMER_REPORT_SCHEMA_VERSION,
  SET_CODE_REGEX,
  VIEWER_INDEX_FILE,
  VIEWER_INDEX_SCHEMA_VERSION,
} from "../src/index.js";
import {
  formatValidationErrors,
  validateDownloadIndex,
  validateDownloadReport,
  validateRenamerReport,
  validateViewerIndex,
} from "../src/validators.js";

test("exports per-schema versions and artifact filenames", () => {
  assert.equal(DOWNLOAD_INDEX_SCHEMA_VERSION, 1);
  assert.equal(DOWNLOAD_REPORT_SCHEMA_VERSION, 1);
  assert.equal(RENAMER_REPORT_SCHEMA_VERSION, 1);
  assert.equal(VIEWER_INDEX_SCHEMA_VERSION, 1);
  assert.equal(DOWNLOAD_INDEX_FILE, "download-index.json");
  assert.equal(DOWNLOAD_REPORT_FILE, "download-report.json");
  assert.equal(RENAMER_REPORT_FILE, "renamer-report.json");
  assert.equal(VIEWER_INDEX_FILE, "viewer-index.json");
});

test("exports frozen ENERGY_CODES matching ENERGY_CODE_SET", () => {
  assert.equal(Object.isFrozen(ENERGY_CODES), true);
  assert.deepEqual(
    [...ENERGY_CODES],
    ["GRA", "FIR", "WAT", "LIG", "PSY", "FIG", "DAR", "MET"],
  );
  assert.equal(ENERGY_CODE_SET.size, ENERGY_CODES.length);
  for (const code of ENERGY_CODES) {
    assert.equal(ENERGY_CODE_SET.has(code), true);
  }
});

test("validates set codes and card numbers", () => {
  assert.equal(SET_CODE_REGEX.test("M4"), true);
  assert.equal(SET_CODE_REGEX.test("M6a"), true);
  assert.equal(SET_CODE_REGEX.test("A"), false);
  assert.equal(SET_CODE_REGEX.test("TOOLONG"), false);

  assert.equal(isValidSetCode("MBD"), true);
  assert.equal(isValidSetCode("M6-a"), false);

  assert.equal(NUMERIC_CARD_REGEX.test("001"), true);
  assert.equal(NUMERIC_CARD_REGEX.test("12"), false);

  assert.equal(isValidCardNumber("018"), true);
  assert.equal(isValidCardNumber("PSY"), true);
  assert.equal(isValidCardNumber("XYZ"), false);
});

test("matches card filenames and main viewer images", () => {
  assert.equal(CARD_FILENAME_REGEX.test("M4-001.webp"), true);
  assert.equal(CARD_FILENAME_REGEX.test("MTK-018.png"), true);
  assert.equal(CARD_FILENAME_REGEX.test("M6a-PSY.jpg"), true);
  assert.equal(CARD_FILENAME_REGEX.test("PSY.webp"), true);
  assert.equal(CARD_FILENAME_REGEX.test("001.webp"), false);
  assert.equal(CARD_FILENAME_REGEX.test("M4-XYZ.webp"), false);
  assert.equal(CARD_FILENAME_REGEX.test("XYZ.webp"), false);

  assert.equal(MAIN_IMAGE_REGEX.test("M4-001.webp"), true);
  assert.equal(MAIN_IMAGE_REGEX.test("M6a-PSY.webp"), true);
  assert.equal(MAIN_IMAGE_REGEX.test("PSY.webp"), true);
  assert.equal(MAIN_IMAGE_REGEX.test("MTK-018.png"), false);
  assert.equal(MAIN_IMAGE_REGEX.test("001.webp"), false);
  assert.equal(MAIN_IMAGE_REGEX.test("XYZ.webp"), false);
});

test("exports compiled Ajv validators for all schemas", () => {
  assert.equal(
    validateDownloadIndex({
      version: DOWNLOAD_INDEX_SCHEMA_VERSION,
      url: "https://asia.pokemon-card.com/tw/card-search/list/?expansionCodes=m4",
      createdAt: "2026-12-19T18:27:07.033Z",
      cards: [],
    }),
    true,
  );
  assert.equal(
    validateDownloadReport({
      version: DOWNLOAD_REPORT_SCHEMA_VERSION,
      createdAt: "2026-12-19T18:27:07.033Z",
      total: 0,
      downloaded: 0,
      errors: [],
    }),
    true,
  );
  assert.equal(
    validateRenamerReport({
      version: RENAMER_REPORT_SCHEMA_VERSION,
      createdAt: "2026-12-20T09:52:12.490Z",
      files: [],
    }),
    true,
  );
  assert.equal(
    validateViewerIndex({
      version: VIEWER_INDEX_SCHEMA_VERSION,
      generatedAt: "2026-12-24T03:36:02.938Z",
      cover: null,
      sections: [{ id: "cards", title: "Cards", items: [] }],
    }),
    true,
  );

  assert.equal(validateViewerIndex({}), false);
  assert.match(formatValidationErrors(validateViewerIndex.errors), /required property/);
});
