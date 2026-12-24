import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);

function loadSchema(name) {
  const url = new URL(`../schemas/${name}.schema.json`, import.meta.url);
  return JSON.parse(readFileSync(url, "utf8"));
}

export const validateDownloadIndex = ajv.compile(loadSchema("download-index"));
export const validateDownloadReport = ajv.compile(loadSchema("download-report"));
export const validateRenamerReport = ajv.compile(loadSchema("renamer-report"));
export const validateViewerIndex = ajv.compile(loadSchema("viewer-index"));

export function formatValidationErrors(errors) {
  return ajv.errorsText(errors);
}
