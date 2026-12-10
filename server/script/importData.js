import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import csv from "csv-parser";

import connectDB from "../config/db.js";
import Scheme from "../models/Scheme.js";
import { resolveApplicationMode } from "../utils/applicationMode.js";

dotenv.config();

/* =========================================================
   PATH
========================================================= */

const __filename =
  fileURLToPath(import.meta.url);

const __dirname =
  path.dirname(__filename);

const csvPath = path.resolve(
  __dirname,
  "../dataset/indian_government_schemes_final.csv"
);

/*
 * Your expected source dataset size.
 *
 * The uploaded CSV contains 4,819 scheme records.
 */
const EXPECTED_ROWS = 4819;

/* =========================================================
   CATEGORIES
========================================================= */

const CANONICAL_CATEGORIES = [
  "Social welfare & Empowerment",
  "Education & Learning",
  "Agriculture,Rural & Environment",
  "Business & Entrepreneurship",
  "Women and Child",
  "Skills & Employment",
  "Banking,Financial Services and Insurance",
  "Health & Wellness",
  "Sports & Culture",
  "Housing & Shelter",
  "Science, IT & Communications",
  "Transport & Infrastructure",
  "Travel & Tourism",
  "Utility & Sanitation",
  "Public Safety,Law & Justice",
];

/* =========================================================
   HELPERS
========================================================= */

const cleanString = (
  value
) => {
  if (
    value === undefined ||
    value === null
  ) {
    return null;
  }

  const cleaned =
    String(value).trim();

  return cleaned || null;
};

const normalize = (
  value
) =>
  String(value || "")
    .trim()
    .toLowerCase();

const isRealUrl = (
  value
) =>
  /^https?:\/\//i.test(
    String(value || "").trim()
  );

const parseNumber = (
  value
) => {
  if (
    value === undefined ||
    value === null ||
    String(value).trim() === ""
  ) {
    return null;
  }

  const number =
    Number(
      String(value)
        .replace(/,/g, "")
        .trim()
    );

  return Number.isFinite(
    number
  )
    ? number
    : null;
};

const parseBoolean = (
  value
) => {
  const cleaned =
    String(
      value ?? ""
    )
      .trim()
      .toLowerCase();

  if (
    [
      "true",
      "1",
      "yes",
      "y",
    ].includes(cleaned)
  ) {
    return true;
  }

  if (
    [
      "false",
      "0",
      "no",
      "n",
    ].includes(cleaned)
  ) {
    return false;
  }

  return null;
};

/* =========================================================
   SLUG
========================================================= */

const slugify = (
  text
) =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(
      /[^a-z0-9]+/g,
      "-"
    )
    .replace(
      /^-+|-+$/g,
      ""
    )
    .slice(0, 80) ||
  "scheme";

/* =========================================================
   CATEGORY PARSER
========================================================= */

const parseCategoryTags = (
  value
) => {
  const raw =
    String(value || "");

  const lower =
    raw.toLowerCase();

  return CANONICAL_CATEGORIES.filter(
    (category) =>
      lower.includes(
        category.toLowerCase()
      )
  );
};

/* =========================================================
   BENEFICIARY PARSER
========================================================= */

const splitValues = (
  value
) =>
  String(value || "")
    .split(",")
    .map(
      (item) =>
        item.trim()
    )
    .filter(Boolean);

/* =========================================================
   TEXT NORMALIZATION
========================================================= */

const normalizeText = (
  value
) =>
  String(value || "")
    .toLowerCase()
    .replace(
      /₹/g,
      " rs "
    )
    .replace(
      /\s+/g,
      " "
    );

/* =========================================================
   ELIGIBILITY PARSER
========================================================= */

const parseEligibility = (
  eligibility
) => {
  const text =
    normalizeText(
      eligibility
    );

  const result = {
    ageMin: null,
    ageMax: null,
    gender: null,
    caste: null,
    incomeMax: null,
    residence: null,
    disability: null,
    bpl: null,
    signals: [],
  };

  /* -------------------------------------------------------
     AGE RANGE
  ------------------------------------------------------- */

  const rangePatterns = [
    /between\s+(\d{1,3})\s*(?:and|to|-)\s*(\d{1,3})\s*years?/i,

    /(?:age|aged)\s*(?:of|between)?\s*(\d{1,3})\s*(?:to|and|-)\s*(\d{1,3})\s*years?/i,

    /(\d{1,3})\s*(?:to|-)\s*(\d{1,3})\s*years?\s*(?:of age)?/i,
  ];

  for (
    const pattern of rangePatterns
  ) {
    const match =
      text.match(pattern);

    if (match) {
      result.ageMin =
        Number(match[1]);

      result.ageMax =
        Number(match[2]);

      break;
    }
  }

  /* -------------------------------------------------------
     MIN AGE
  ------------------------------------------------------- */

  if (
    result.ageMin === null
  ) {
    const min =
      text.match(
        /(?:minimum|min\.?|at least)\s*age\s*(?:of\s*)?(\d{1,3})/i
      ) ||
      text.match(
        /age\s*(?:should be|must be)\s*(\d{1,3})\s*(?:years)?\s*(?:or above|and above)/i
      );

    if (min) {
      result.ageMin =
        Number(min[1]);
    }
  }

  /* -------------------------------------------------------
     MAX AGE
  ------------------------------------------------------- */

  if (
    result.ageMax === null
  ) {
    const max =
      text.match(
        /(?:maximum|max\.?|not more than|up to)\s*age\s*(?:of\s*)?(\d{1,3})/i
      ) ||
      text.match(
        /(?:below|under)\s*(\d{1,3})\s*years?/i
      );

    if (max) {
      result.ageMax =
        Number(max[1]);
    }
  }

  /* -------------------------------------------------------
     GENDER
  ------------------------------------------------------- */

  if (
    /\btransgender\b|\bthird gender\b/.test(
      text
    )
  ) {
    result.gender =
      "transgender";
  } else if (
    /\bwomen\b|\bwoman\b|\bfemale\b|\bgirls?\b/.test(
      text
    )
  ) {
    result.gender =
      "female";
  } else if (
    /\bmen\b|\bman\b|\bmale\b|\bboys?\b/.test(
      text
    )
  ) {
    result.gender =
      "male";
  }

  /* -------------------------------------------------------
     CASTE
  ------------------------------------------------------- */

  if (
    /scheduled caste|\bsc\b/.test(
      text
    )
  ) {
    result.caste =
      "SC";
  } else if (
    /scheduled tribe|\bst\b/.test(
      text
    )
  ) {
    result.caste =
      "ST";
  } else if (
    /other backward|\bobc\b/.test(
      text
    )
  ) {
    result.caste =
      "OBC";
  }

  /* -------------------------------------------------------
     INCOME
  ------------------------------------------------------- */

  const incomePatterns = [
    /(?:annual|family|household)?\s*income[^\d]{0,30}(?:rs\.?|inr)?\s*([\d,]+)\s*(lakh|lac|crore)?/i,

    /(?:rs\.?|inr)\s*([\d,]+)\s*(lakh|lac|crore)?[^.]{0,50}\bincome\b/i,
  ];

  for (
    const pattern of incomePatterns
  ) {
    const match =
      text.match(pattern);

    if (match) {
      let value =
        Number(
          match[1].replace(
            /,/g,
            ""
          )
        );

      const unit =
        String(
          match[2] || ""
        ).toLowerCase();

      if (
        unit === "lakh" ||
        unit === "lac"
      ) {
        value *= 100000;
      }

      if (
        unit === "crore"
      ) {
        value *= 10000000;
      }

      if (
        Number.isFinite(
          value
        ) &&
        value > 0
      ) {
        result.incomeMax =
          value;

        break;
      }
    }
  }

  /* -------------------------------------------------------
     RESIDENCE
  ------------------------------------------------------- */

  if (
    /\brural\b|village|gram panchayat/.test(
      text
    )
  ) {
    result.residence =
      "rural";
  } else if (
    /\burban\b|municipal corporation|municipality|town/.test(
      text
    )
  ) {
    result.residence =
      "urban";
  }

  /* -------------------------------------------------------
     DISABILITY
  ------------------------------------------------------- */

  if (
    /disab|divyang|physically handicapped|persons with disabilities/.test(
      text
    )
  ) {
    result.disability =
      true;
  }

  /* -------------------------------------------------------
     BPL
  ------------------------------------------------------- */

  if (
    /\bbpl\b|below poverty line|poverty line/.test(
      text
    )
  ) {
    result.bpl =
      true;
  }

  /* -------------------------------------------------------
     SIGNALS
  ------------------------------------------------------- */

  const signalMap = {
    student:
      /student|school|college|scholarship|education/.test(
        text
      ),

    farmer:
      /farmer|agricultur|cultivator/.test(
        text
      ),

    women:
      /women|woman|female|girl/.test(
        text
      ),

    youth:
      /youth|young/.test(
        text
      ),

    seniorCitizen:
      /senior citizen|elderly|old age/.test(
        text
      ),

    disability:
      result.disability ===
      true,

    bpl:
      result.bpl === true,

    minority:
      /minority|minorities/.test(
        text
      ),

    employment:
      /employment|job|worker|labour|labor|self employment/.test(
        text
      ),
  };

  result.signals =
    Object.entries(
      signalMap
    )
      .filter(
        ([, value]) =>
          value
      )
      .map(
        ([key]) =>
          key
      );

  return result;
};

/* =========================================================
   BUILD SCHEME
========================================================= */

const buildScheme = (
  row,
  seenSlugs
) => {
  const schemeName =
    cleanString(
      row.scheme_name
    );

  /*
   * DO NOT silently skip records.
   *
   * The importer will validate these
   * before deleting MongoDB data.
   */
  if (!schemeName) {
    return {
      __invalid: true,
      reason:
        "Missing scheme_name",
      sourceIndex:
        row.index,
    };
  }

  const details =
    cleanString(
      row.description
    ) || "";

  const benefits =
    cleanString(
      row.benefits
    ) || "";

  const eligibility =
    cleanString(
      row.eligibility_text
    ) || "";

  const application =
    cleanString(
      row.application_process
    ) || "";

  const documents =
    cleanString(
      row.documents_required
    ) || "";

  const state =
    cleanString(
      row.state
    );

  const category =
    cleanString(
      row.category
    );

  const categoryTags =
    parseCategoryTags(
      category
    );

  const beneficiaryTags =
    splitValues(
      row.beneficiary_type
    );

  const eligibilityData =
    parseEligibility(
      eligibility
    );

  /* -------------------------------------------------------
     UNIQUE SLUG
  ------------------------------------------------------- */

  const baseSlug =
    slugify(
      schemeName
    );

  let slug =
    baseSlug;

  let counter = 2;

  while (
    seenSlugs.has(slug)
  ) {
    slug =
      `${baseSlug}-${counter++}`;
  }

  seenSlugs.add(
    slug
  );

  /* -------------------------------------------------------
     APPLICATION
  ------------------------------------------------------- */

  const rawApplicationUrl =
    cleanString(
      row.application_url
    );

  const applicationUrl =
    isRealUrl(
      rawApplicationUrl
    )
      ? rawApplicationUrl
      : null;

  const rawApplicationType =
    normalize(
      row.application_type
    ).toUpperCase();

  /* The dataset column can disagree with the [Online]/[Offline]
     markers in the "How to apply" text, so the markers decide. */
  const applicationType =
    resolveApplicationMode(
      application,
      rawApplicationType
    );

  /* -------------------------------------------------------
     RETURN SCHEME
  ------------------------------------------------------- */

  return {
    schemeName,

    slug,

    shortDescription:
      details
        .replace(
          /\s+/g,
          " "
        )
        .slice(
          0,
          180
        )
        .trim(),

    details,

    benefits,

    eligibility,

    application,

    documents,

    ministry:
      cleanString(
        row.ministry
      ),

    department:
      cleanString(
        row.department
      ),

    level:
      normalize(
        state
      ) === "central"
        ? "Central"
        : "State / UT",

    state,

    schemeCategory:
      category,

    categoryTags,

    beneficiaryType:
      cleanString(
        row.beneficiary_type
      ),

    beneficiaryTags,

    tags: [
      ...categoryTags,
      ...beneficiaryTags,
      ...eligibilityData.signals,
    ].join(", "),

    eligibilityAgeMin:
      parseNumber(
        row.eligibility_age_min
      ) ??
      eligibilityData.ageMin,

    eligibilityAgeMax:
      parseNumber(
        row.eligibility_age_max
      ) ??
      eligibilityData.ageMax,

    eligibilityGender:
      cleanString(
        row.eligibility_gender
      ) ??
      eligibilityData.gender,

    eligibilityCaste:
      cleanString(
        row.eligibility_caste
      ) ??
      eligibilityData.caste,

    eligibilityIncomeMax:
      parseNumber(
        row.eligibility_income_max
      ) ??
      eligibilityData.incomeMax,

    eligibilityResidence:
      cleanString(
        row.eligibility_residence
      ) ??
      eligibilityData.residence,

    eligibilityState:
      cleanString(
        row.eligibility_state
      ) ??
      state,

    eligibilityDisability:
      parseBoolean(
        row.eligibility_disability
      ) ??
      eligibilityData.disability,

    eligibilityBpl:
      parseBoolean(
        row.eligibility_bpl
      ) ??
      eligibilityData.bpl,

    signalFlags:
      eligibilityData.signals,

    applicationType,

    applicationUrl,

    applicationNote:
      !applicationUrl &&
      rawApplicationUrl
        ? rawApplicationUrl
        : null,

    hasOnlineApply:
      applicationType ===
        "ONLINE" &&
      Boolean(
        applicationUrl
      ),

    mySchemeUrl:
      cleanString(
        row.myscheme_url
      ),

    urlTrustStatus:
      cleanString(
        row.url_trust_status
      ),

    urlVerificationNote:
      cleanString(
        row.url_verification_note
      ),

    verificationEvidence:
      cleanString(
        row.verification_evidence
      ),

    lastWebReview:
      cleanString(
        row.last_web_review
      ),

    searchCount: 0,
  };
};

/* =========================================================
   READ CSV
========================================================= */

const readCsv = () =>
  new Promise((resolve, reject) => {
    const rows = [];

    let headersPrinted = false;

    fs.createReadStream(csvPath)
      .pipe(
        csv({
          mapHeaders: ({ header }) => {
            return String(header || "")
              .replace(/^\uFEFF/, "")
              .trim()
              .toLowerCase()
              .replace(/\s+/g, "_");
          },
        })
      )
      .on("headers", (headers) => {
        console.log(
          "CSV columns detected:"
        );

        console.log(headers);

        headersPrinted = true;

        /*
         * Make sure the required column exists.
         */
        if (
          !headers.includes(
            "scheme_name"
          )
        ) {
          reject(
            new Error(
              `CSV does not contain a "scheme_name" column. Detected columns: ${headers.join(", ")}`
            )
          );
        }
      })
      .on("data", (row) => {
        rows.push(row);
      })
      .on("end", () => {
        if (!headersPrinted) {
          reject(
            new Error(
              "CSV file appears to be empty or has no header."
            )
          );

          return;
        }

        resolve(rows);
      })
      .on("error", reject);
  });

/* =========================================================
   IMPORT
========================================================= */

const importData =
  async () => {
    try {
      console.log(
        "======================================"
      );

      console.log(
        "Starting scheme data import..."
      );

      console.log(
        "CSV:",
        csvPath
      );

      /* -----------------------------------------------------
         CHECK CSV
      ----------------------------------------------------- */

      if (
        !fs.existsSync(
          csvPath
        )
      ) {
        throw new Error(
          `CSV file not found: ${csvPath}`
        );
      }

      /* -----------------------------------------------------
         CONNECT DATABASE
      ----------------------------------------------------- */

      await connectDB();

      /* -----------------------------------------------------
         READ CSV
      ----------------------------------------------------- */

      const rows =
        await readCsv();

      console.log(
        `CSV rows found: ${rows.length}`
      );

      /* -----------------------------------------------------
         VERY IMPORTANT:
         NEVER DELETE DATABASE DATA IF
         SOURCE DATA IS WRONG.
      ----------------------------------------------------- */

      if (
        rows.length !==
        EXPECTED_ROWS
      ) {
        throw new Error(
          `CSV validation failed. Expected ${EXPECTED_ROWS} rows but found ${rows.length}. MongoDB was NOT modified.`
        );
      }

      /* -----------------------------------------------------
         BUILD SCHEMES
      ----------------------------------------------------- */

      const seenSlugs =
        new Set();

      const schemes = [];

      const invalidRows = [];

      for (
        const row of rows
      ) {
        const scheme =
          buildScheme(
            row,
            seenSlugs
          );

        if (
          scheme?.__invalid
        ) {
          invalidRows.push(
            scheme
          );
        } else {
          schemes.push(
            scheme
          );
        }
      }

      /* -----------------------------------------------------
         VALIDATE RECORD COUNT
      ----------------------------------------------------- */

      if (
        invalidRows.length >
        0
      ) {
        console.error(
          "Invalid CSV records:"
        );

        console.error(
          invalidRows.slice(
            0,
            20
          )
        );

        throw new Error(
          `${invalidRows.length} CSV rows could not be converted into schemes. MongoDB was NOT modified.`
        );
      }

      if (
        schemes.length !==
        rows.length
      ) {
        throw new Error(
          `Import validation failed. CSV=${rows.length}, schemes=${schemes.length}. MongoDB was NOT modified.`
        );
      }

      /* -----------------------------------------------------
         CALCULATE EXPECTED STATS
      ----------------------------------------------------- */

      const central =
        schemes.filter(
          (scheme) =>
            normalize(
              scheme.state
            ) === "central"
        ).length;

      const stateUT =
        schemes.length -
        central;

      const online =
        schemes.filter(
          (scheme) =>
            scheme.applicationType ===
            "ONLINE"
        ).length;

      const offline =
        schemes.filter(
          (scheme) =>
            scheme.applicationType ===
            "OFFLINE"
        ).length;

      /* -----------------------------------------------------
         FINAL VALIDATION
      ----------------------------------------------------- */

      console.log(
        "--------------------------------------"
      );

      console.log(
        `Prepared schemes: ${schemes.length}`
      );

      console.log(
        `Central schemes: ${central}`
      );

      console.log(
        `State / UT schemes: ${stateUT}`
      );

      console.log(
        `Online application: ${online}`
      );

      console.log(
        `Offline application: ${offline}`
      );

      console.log(
        "--------------------------------------"
      );

      /*
       * Expected dataset numbers.
       */
      if (
        schemes.length !==
        4819
      ) {
        throw new Error(
          "Expected exactly 4819 schemes before database replacement."
        );
      }

      if (
        central !==
        683
      ) {
        throw new Error(
          `Expected 683 Central schemes but found ${central}. MongoDB was NOT modified.`
        );
      }

      if (
        stateUT !==
        4136
      ) {
        throw new Error(
          `Expected 4136 State / UT schemes but found ${stateUT}. MongoDB was NOT modified.`
        );
      }

      /* -----------------------------------------------------
         ONLY NOW MODIFY DATABASE
      ----------------------------------------------------- */

      console.log(
        "Validation successful."
      );

      console.log(
        "Replacing MongoDB scheme collection..."
      );

      await Scheme.deleteMany(
        {}
      );

      await Scheme.insertMany(
        schemes,
        {
          ordered: true,
        }
      );

      /* -----------------------------------------------------
         VERIFY DATABASE AFTER INSERT
      ----------------------------------------------------- */

      const dbTotal =
        await Scheme.countDocuments(
          {}
        );

      const dbCentral =
        await Scheme.countDocuments(
          {
            state: {
              $regex:
                "^\\s*central\\s*$",
              $options: "i",
            },
          }
        );

      const dbStateUT =
        dbTotal -
        dbCentral;

      console.log(
        "======================================"
      );

      console.log(
        "IMPORT SUCCESSFUL"
      );

      console.log(
        `MongoDB total: ${dbTotal}`
      );

      console.log(
        `MongoDB Central: ${dbCentral}`
      );

      console.log(
        `MongoDB State / UT: ${dbStateUT}`
      );

      console.log(
        "======================================"
      );

      /* -----------------------------------------------------
         FINAL SAFETY CHECK
      ----------------------------------------------------- */

      if (
        dbTotal !==
          4819 ||
        dbCentral !==
          683 ||
        dbStateUT !==
          4136
      ) {
        throw new Error(
          `Post-import verification failed: total=${dbTotal}, central=${dbCentral}, stateUT=${dbStateUT}`
        );
      }

      console.log(
        "Database verification passed."
      );

      process.exit(
        0
      );
    } catch (error) {
      console.error(
        "======================================"
      );

      console.error(
        "DATABASE / IMPORT FAILED"
      );

      console.error(
        error.message
      );

      console.error(
        "MongoDB was NOT modified if validation failed."
      );

      console.error(
        "======================================"
      );

      process.exit(
        1
      );
    }
  };

importData();