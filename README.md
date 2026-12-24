# @leesei/ptcg-set-common

Shared constants, TypeScript types, validators, and [JSON Schema](https://json-schema.org/) (Draft 2020-12) definitions for:

- `ptcg-set-downloader`: `download-index.json`, `download-report.json`
- `ptcg-set-renamer`: `renamer-report.json`
- `ptcg-set-viewer`: `viewer-index.json`

Every schema requires a numeric root `"version"` field, currently `1` for all schemas.

## Installation

```sh
npm install @leesei/ptcg-set-common
```

Or from a local checkout:

```sh
npm install file:../ptcg-set-common
```

## Runtime Exports

Import shared constants, validators, and TypeScript types from `@leesei/ptcg-set-common`:

- Schema versions: `DOWNLOAD_INDEX_SCHEMA_VERSION`, `DOWNLOAD_REPORT_SCHEMA_VERSION`, `RENAMER_REPORT_SCHEMA_VERSION`, `VIEWER_INDEX_SCHEMA_VERSION` (all currently `1`)
- Artifact filenames: `DOWNLOAD_INDEX_FILE`, `DOWNLOAD_REPORT_FILE`, `RENAMER_REPORT_FILE`, `VIEWER_INDEX_FILE`
- Card identifiers: `ENERGY_CODES`, `ENERGY_CODE_SET`, `SET_CODE_REGEX`, `NUMERIC_CARD_REGEX`, `CARD_FILENAME_REGEX`, `MAIN_IMAGE_REGEX`
- Validators: `isValidSetCode`, `isValidCardNumber`
- Types: `EnergyCode`, `CardEntry`, `DownloadIndex`, `ReportError`, `DownloadReport`, `CropBox`, `FileReportEntry`, `RenamerReport`, `IndexItem`, `IndexSection`, `ViewerIndex`

## Schemas

| Artifact | Schema path |
| --- | --- |
| `download-index.json` | `@leesei/ptcg-set-common/schemas/download-index.schema.json` |
| `download-report.json` | `@leesei/ptcg-set-common/schemas/download-report.schema.json` |
| `renamer-report.json` | `@leesei/ptcg-set-common/schemas/renamer-report.schema.json` |
| `viewer-index.json` | `@leesei/ptcg-set-common/schemas/viewer-index.schema.json` |

All schemas use `additionalProperties: false` and reference formats (`date-time`, `uri`), so enable format validation in the validator.

## Validators (Ajv)

Import precompiled Draft 2020-12 Ajv validators from `@leesei/ptcg-set-common/validators`:

```js
import {
  formatValidationErrors,
  validateDownloadIndex,
  validateDownloadReport,
  validateRenamerReport,
  validateViewerIndex,
} from "@leesei/ptcg-set-common/validators";

if (!validateRenamerReport(report)) {
  throw new Error(formatValidationErrors(validateRenamerReport.errors));
}
```

## Usage with Ajv directly

```js
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import downloadReportSchema from "@leesei/ptcg-set-common/schemas/download-report.schema.json" with { type: "json" };

const ajv = new Ajv2020({ allErrors: true });
addFormats(ajv);

const validate = ajv.compile(downloadReportSchema);
if (!validate(report)) {
  console.error(validate.errors);
}
```

## Development

```sh
npm install
npm test
```

## License

MIT
