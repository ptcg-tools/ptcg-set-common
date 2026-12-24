import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  formatValidationErrors,
  validateDownloadIndex,
  validateDownloadReport,
  validateRenamerReport,
  validateViewerIndex,
} from "../src/validators.js";

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const validate = {
  "download-index": validateDownloadIndex,
  "download-report": validateDownloadReport,
  "renamer-report": validateRenamerReport,
  "viewer-index": validateViewerIndex,
};

for (const name of Object.keys(validate)) {
  const file = path.join(packageDir, "schemas", `${name}.schema.json`);
  const schema = JSON.parse(await readFile(file, "utf8"));
  assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
}

function assertValid(name, data) {
  assert.equal(validate[name](data), true, formatValidationErrors(validate[name].errors));
}

function assertInvalid(name, data) {
  assert.equal(validate[name](data), false, `expected ${name} to reject ${JSON.stringify(data)}`);
}

test("root version is required and must be integer 1", () => {
  const docs = {
    "download-index": {
      version: 1,
      url: "https://asia.pokemon-card.com/tw/card-search/list/?expansionCodes=m4",
      createdAt: "2026-12-19T18:27:07.033Z",
      cards: [],
    },
    "download-report": {
      version: 1,
      createdAt: "2026-12-19T18:27:07.033Z",
      total: 120,
      downloaded: 120,
      errors: [],
    },
    "renamer-report": {
      version: 1,
      createdAt: "2026-12-20T09:52:12.490Z",
      files: [],
    },
    "viewer-index": {
      version: 1,
      generatedAt: "2026-12-24T03:36:02.938Z",
      cover: null,
      sections: [{ id: "cards", title: "Cards", items: [] }],
    },
  };

  for (const [name, doc] of Object.entries(docs)) {
    assertValid(name, doc);

    const { version: _omitted, ...withoutVersion } = doc;
    assertInvalid(name, withoutVersion);
    assertInvalid(name, { ...doc, version: 2 });
    assertInvalid(name, { ...doc, version: "1" });
  }
});

test("download-index schema accepts card entries and rejects malformed roots/items", () => {
  const doc = {
    version: 1,
    url: "https://asia.pokemon-card.com/tw/card-search/list/?expansionCodes=m4",
    createdAt: "2026-12-19T18:27:07.033Z",
    cards: [
      {
        detailsUrl: "https://asia.pokemon-card.com/tw/card-search/detail/18421/",
        imageUrl: "https://asia.pokemon-card.com/tw/card-img/tw00018421.png",
      },
    ],
  };

  assertValid("download-index", doc);
  assertInvalid("download-index", { ...doc, extra: true });
  assertInvalid("download-index", { ...doc, url: "not a url" });
  assertInvalid("download-index", { ...doc, createdAt: "not a date" });
  assertInvalid("download-index", { ...doc, cards: undefined });
  assertInvalid("download-index", { ...doc, cards: [{ detailsUrl: doc.cards[0].detailsUrl }] });
  assertInvalid("download-index", {
    ...doc,
    cards: [{ ...doc.cards[0], imageUrl: 42 }],
  });
});

test("download-report schema validates counts and error entries", () => {
  const doc = {
    version: 1,
    createdAt: "2026-12-19T18:27:07.033Z",
    total: 120,
    downloaded: 119,
    errors: [
      {
        url: "https://asia.pokemon-card.com/tw/card-img/tw00018557.png",
        error: "HTTP 404 Not Found",
      },
    ],
  };

  assertValid("download-report", doc);
  assertValid("download-report", { ...doc, errors: [], downloaded: 120 });
  assertInvalid("download-report", { ...doc, extra: true });
  assertInvalid("download-report", { ...doc, total: -1 });
  assertInvalid("download-report", { ...doc, downloaded: 1.5 });
  assertInvalid("download-report", { ...doc, errors: [{ url: doc.errors[0].url }] });
  assertInvalid("download-report", { ...doc, errors: [{ url: "bad url", error: "x" }] });
});

test("renamer-report schema validates extraction entries and skipped entries", () => {
  const doc = {
    version: 1,
    createdAt: "2026-12-20T09:52:12.490Z",
    files: [
      {
        originalFile: "028.png",
        renamedTo: "MTK-018.png",
        set_code: "MTK",
        card_number: "018",
        crop_box: { x: 77, y: 1131, width: 257, height: 44 },
        rotation_deg: 0,
        confidence: 0.912,
        needs_review: false,
      },
      {
        originalFile: "M4-001.webp",
        renamedTo: null,
        set_code: "",
        card_number: "",
        crop_box: { x: 0, y: 0, width: 0, height: 0 },
        rotation_deg: 0,
        confidence: 0,
        needs_review: false,
      },
      {
        originalFile: "041.webp",
        renamedTo: null,
        set_code: "M6a",
        card_number: "157",
        crop_box: { x: 0, y: 0, width: 434, height: 139 },
        rotation_deg: 270,
        confidence: 0.84,
        needs_review: true,
      },
    ],
  };

  assertValid("renamer-report", doc);
  assertInvalid("renamer-report", { ...doc, extra: true });
  assertInvalid("renamer-report", {
    ...doc,
    files: [{ ...doc.files[0], rotation_deg: 45 }],
  });
  assertInvalid("renamer-report", {
    ...doc,
    files: [{ ...doc.files[0], confidence: 1.1 }],
  });
  assertInvalid("renamer-report", {
    ...doc,
    files: [{ ...doc.files[0], crop_box: { x: -1, y: 0, width: 1, height: 1 } }],
  });
  assertInvalid("renamer-report", {
    ...doc,
    files: [{ ...doc.files[0], renamedTo: false }],
  });
  assertInvalid("renamer-report", {
    ...doc,
    files: [{ ...doc.files[0], originalFile: "" }],
  });
  assertInvalid("renamer-report", {
    ...doc,
    files: [{ ...doc.files[0], crop_box: { x: 0, y: 0, width: 1 } }],
  });
  assertInvalid("renamer-report", {
    ...doc,
    files: [{ ...doc.files[0], needs_review: "false" }],
  });
});

test("viewer-index schema validates sections, labels, and safe relative paths", () => {
  const doc = {
    version: 1,
    generatedAt: "2026-12-24T03:36:02.938Z",
    cover: null,
    sections: [
      {
        id: "cards",
        title: "Cards",
        items: [{ file: "M4-001.webp", label: "M4-001" }],
      },
      {
        id: "connected-illustration",
        title: "Connected Illustration",
        items: [
          {
            file: "connected-illustration/086_087_114.webp",
            label: "086 / 087 / 114",
          },
        ],
      },
    ],
  };

  assertValid("viewer-index", doc);
  assertValid("viewer-index", { ...doc, cover: "_cover.webp" });
  assertValid("viewer-index", {
    ...doc,
    sections: [{ id: "cards", title: "Cards", items: [] }],
  });
  assertInvalid("viewer-index", { ...doc, extra: true });
  assertInvalid("viewer-index", { ...doc, cover: 123 });
  assertInvalid("viewer-index", { ...doc, generatedAt: "not a date" });
  assertInvalid("viewer-index", { ...doc, sections: [] });
  assertInvalid("viewer-index", {
    ...doc,
    sections: [{ id: "cards", title: "Cards" }],
  });
  assertInvalid("viewer-index", {
    ...doc,
    sections: [{ id: "cards", title: "Cards", items: [{ file: "M4-001.webp" }] }],
  });
  for (const unsafe of [
    "/abs.webp",
    "../secret.webp",
    "a/../secret.webp",
    "a/./b.webp",
    "a\\\\b.webp",
    "a//b.webp",
    "a/",
    "a\0b.webp",
  ]) {
    assertInvalid("viewer-index", {
      ...doc,
      cover: unsafe,
    });
    assertInvalid("viewer-index", {
      ...doc,
      sections: [
        {
          id: "cards",
          title: "Cards",
          items: [{ file: unsafe, label: "unsafe" }],
        },
      ],
    });
  }
});
