import Scheme from "../models/Scheme.js";

/* =========================================================
   CONSTANTS
========================================================= */

const PAGE_SIZE = 10;

const CATEGORIES = [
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

const clean = (value) => String(value ?? "").trim();

const escapeRegex = (value = "") =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/*
 * Normalize values before comparing them.
 * "Education & Learning" and " education & learning "
 * are treated as the same category.
 */
const normalizedRegex = (value) => ({
  $regex: `^\\s*${escapeRegex(value)}\\s*$`,
  $options: "i",
});

/*
 * Flexible category matching (also matches comma separated lists).
 */
const categoryRegex = (value) => ({
  $regex: escapeRegex(value),
  $options: "i",
});

/* =========================================================
   ELIGIBILITY FILTER HELPERS
========================================================= */

/* UI value -> text that really exists in your category data */
const CATEGORY_ALIASES = {
  finance: "Banking,Financial",
  "skill development": "Skills & Employment",
};

const ELIGIBILITY_FIELDS = [
  "eligibility",
  "schemeName",
  "shortDescription",
  "beneficiaryType",
];

/*
 * string        = case-insensitive pattern
 * { cs: "..." } = case-sensitive pattern (for SC, ST, EWS, DBT...)
 */
const textMatch = (patterns, fields = ELIGIBILITY_FIELDS) => ({
  $or: fields.flatMap((field) =>
    patterns.map((p) =>
      typeof p === "string"
        ? { [field]: { $regex: p, $options: "i" } }
        : { [field]: { $regex: p.cs } }
    )
  ),
});

const FILTER_PATTERNS = {
  gender: {
    male: ["\\b(male|men|boys?|man)\\b"],
    female: ["\\b(women|woman|female|girls?)\\b"],
    transgender: ["transgender", "third gender"],
  },
  caste: {
    sc: ["scheduled castes?", "dalit", { cs: "\\bSC\\b" }],
    st: ["scheduled tribes?", "tribal", "adivasi", { cs: "\\bST\\b" }],
    obc: ["other backward", "backward class", { cs: "\\b(OBC|EBC|MBC)\\b" }],
    general: [
      "general (category|caste)",
      "economically weaker",
      { cs: "\\bEWS\\b" },
    ],
  },
  maritalstatus: {
    single: ["unmarried", "\\bsingle\\b"],
    married: [
      "\\bmarried\\b",
      "\\bmarriage\\b",
      "\\bwife\\b",
      "\\bhusband\\b",
      "newly[- ]wed",
    ],
    widow: ["\\bwidow"],
    divorced: ["divorc", "deserted", "separated"],
  },
  employment: {
    employed: ["\\bemployed\\b", "\\bemployee", "salaried"],
    unemployed: ["unemploy", "jobless", "job seeker"],
    "self employed": ["self[- ]employ", "own business", "entrepreneur"],
    student: ["\\bstudents?\\b", "scholarship"],
  },
  occupation: {
    farmer: ["\\bfarmers?\\b", "cultivat"],
    student: ["\\bstudents?\\b", "scholarship"],
    entrepreneur: ["entrepreneur", "start-?up", "\\bMSME\\b"],
    worker: ["\\bworkers?\\b", "\\blabou?rers?\\b", "artisan"],
    artist: ["\\bartists?\\b", "\\bfolk\\b", "\\bpainters?\\b"],
    teacher: ["\\bteachers?\\b", "\\beducators?\\b"],
  },
};

const DISABILITY_PATTERNS = [
  "disab",
  "divyang",
  "handicap",
  "differently[- ]abled",
  "visually impaired",
  { cs: "\\bPwD\\b" },
];

const MINORITY_PATTERNS = [
  "minorit",
  "muslim",
  "christian",
  "sikh",
  "buddhist",
  "jain",
  "parsi",
];

const DBT_PATTERNS = ["direct benefit transfer", { cs: "\\bDBT\\b" }];

/* =========================================================
   SEARCHABLE FIELDS
========================================================= */

const textFields = [
  "schemeName",
  "shortDescription",
  "details",
  "benefits",
  "eligibility",
  "application",
  "documents",
  "ministry",
  "department",
  "schemeCategory",
  "beneficiaryType",
  "state",
  "tags",
  "applicationNote",
];

/* =========================================================
   TEXT SEARCH
========================================================= */

const buildTextSearch = (q) => {
  const value = clean(q);

  if (!value) {
    return null;
  }

  const regex = {
    $regex: escapeRegex(value),
    $options: "i",
  };

  return {
    $or: textFields.map((field) => ({
      [field]: regex,
    })),
  };
};

/* =========================================================
   BUILD SEARCH QUERY
========================================================= */

const buildSearchQuery = (params) => {
  const conditions = [];

  /* TEXT SEARCH */

  const textSearch = buildTextSearch(params.q);

  if (textSearch) {
    conditions.push(textSearch);
  }

  /* STATE */

  const state = clean(params.state);

  if (state) {
    conditions.push({
      state: normalizedRegex(state),
    });
  }

  /*
   * LEVEL (Central / State-UT)
   * Same rule as the home page counts: a scheme is Central when its
   * state is "Central"; State / UT is everything else.
   */

  const level = clean(params.level).toLowerCase();

  if (level) {
    const centralCondition = {
      state: { $regex: /^\s*central\s*$/i },
    };

    if (level === "central") {
      conditions.push(centralCondition);
    } else if (level.startsWith("state")) {
      conditions.push({ $nor: [centralCondition] });
    }
  }

  /*
   * CATEGORY
   * Search BOTH categoryTags and schemeCategory so the count
   * matches the Home category count.
   */

  const category = clean(params.category);

  if (category) {
    const pattern = escapeRegex(
      CATEGORY_ALIASES[category.toLowerCase()] || category
    );

    conditions.push({
      $or: [
        { categoryTags: { $regex: pattern, $options: "i" } },
        { schemeCategory: { $regex: pattern, $options: "i" } },
      ],
    });
  }

  /* BENEFICIARY */

  const beneficiaryType = clean(params.beneficiaryType);

  if (beneficiaryType) {
    conditions.push({
      $or: [
        { beneficiaryTags: categoryRegex(beneficiaryType) },
        { beneficiaryType: categoryRegex(beneficiaryType) },
      ],
    });
  }

  /* APPLICATION TYPE */

  const applicationType = clean(params.applicationType).toUpperCase();

  if (["ONLINE", "OFFLINE", "UNKNOWN"].includes(applicationType)) {
    conditions.push({
      applicationType: applicationType,
    });
  }

  /* MINISTRY */

  const ministry = clean(params.ministry);

  if (ministry) {
    conditions.push({
      ministry: {
        $regex: escapeRegex(ministry),
        $options: "i",
      },
    });
  }

  /* DEPARTMENT */

  const department = clean(params.department);

  if (department) {
    conditions.push({
      department: {
        $regex: escapeRegex(department),
        $options: "i",
      },
    });
  }

  /* ONLINE APPLICATION */

  if (clean(params.online) === "yes") {
    conditions.push({
      hasOnlineApply: true,
    });
  }

  /* RESIDENCE - central schemes apply to residents of every state */

  const residence = clean(params.residence);

  if (residence) {
    conditions.push({
      $or: [
        { state: normalizedRegex(residence) },
        { state: normalizedRegex("Central") },
      ],
    });
  }

  /* AGE (frontend sends one representative number) */

  const age = Number(clean(params.age));

  if (Number.isFinite(age) && age > 0) {
    const bandWords =
      age < 18
        ? ["child", "minor", "school"]
        : age >= 60
        ? ["senior citizen", "elderly", "old age"]
        : age <= 25
        ? ["youth", "young", "college"]
        : [];

    conditions.push({
      $or: [
        {
          $and: [
            {
              $or: [
                { eligibilityAgeMin: { $ne: null } },
                { eligibilityAgeMax: { $ne: null } },
              ],
            },
            {
              $or: [
                { eligibilityAgeMin: null },
                { eligibilityAgeMin: { $lte: age } },
              ],
            },
            {
              $or: [
                { eligibilityAgeMax: null },
                { eligibilityAgeMax: { $gte: age } },
              ],
            },
          ],
        },
        ...(bandWords.length ? [textMatch(bandWords)] : []),
      ],
    });
  }

  /* TEXT-BASED SELECT FILTERS */

  ["gender", "caste", "maritalStatus", "employment", "occupation"].forEach(
    (key) => {
      const value = clean(params[key]).toLowerCase();
      const patterns = FILTER_PATTERNS[key.toLowerCase()]?.[value];

      if (patterns) {
        conditions.push(textMatch(patterns));
      }
    }
  );

  /* DISABILITY / DIFFERENTLY ABLED */

  const disability = clean(params.disability).toLowerCase();

  if (disability === "yes" || clean(params.differentlyAbled) === "yes") {
    conditions.push({
      $or: [{ eligibilityDisability: true }, textMatch(DISABILITY_PATTERNS)],
    });
  } else if (disability === "no") {
    conditions.push({
      $nor: [
        { eligibilityDisability: true },
        textMatch(DISABILITY_PATTERNS, ["schemeName", "beneficiaryType"]),
      ],
    });
  }

  /* MINORITY / DBT */

  if (clean(params.minority) === "yes") {
    conditions.push(textMatch(MINORITY_PATTERNS));
  }

  if (clean(params.dbt) === "yes") {
    conditions.push(
      textMatch(DBT_PATTERNS, [...ELIGIBILITY_FIELDS, "benefits"])
    );
  }

  /* No filters = ALL documents */

  if (conditions.length === 0) {
    return {};
  }

  return {
    $and: conditions,
  };
};

/* =========================================================
   GET ALL SCHEMES
========================================================= */

const getAllSchemes = async (req, res) => {
  try {
    const schemes = await Scheme.find({})
      .sort({
        schemeName: 1,
      })
      .lean();

    res.json({
      success: true,
      count: schemes.length,
      schemes,
    });
  } catch (error) {
    console.error("Error fetching schemes:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch schemes",
    });
  }
};

/* =========================================================
   GET SCHEME BY ID
========================================================= */

const getSchemeById = async (req, res) => {
  try {
    const scheme = await Scheme.findByIdAndUpdate(
      req.params.id,
      {
        $inc: {
          searchCount: 1,
        },
      },
      {
        returnDocument: "after",
      }
    ).lean();

    if (!scheme) {
      return res.status(404).json({
        success: false,
        message: "Scheme not found",
      });
    }

    res.json({
      success: true,
      scheme,
    });
  } catch (error) {
    console.error("Error fetching scheme:", error);

    res.status(400).json({
      success: false,
      message: "Invalid scheme id",
    });
  }
};

/* =========================================================
   GET SCHEME BY SLUG
========================================================= */

const getSchemeBySlug = async (req, res) => {
  try {
    const scheme = await Scheme.findOneAndUpdate(
      {
        slug: req.params.slug,
      },
      {
        $inc: {
          searchCount: 1,
        },
      },
      {
        returnDocument: "after",
      }
    ).lean();

    if (!scheme) {
      return res.status(404).json({
        success: false,
        message: "Scheme not found",
      });
    }

    res.json({
      success: true,
      scheme,
    });
  } catch (error) {
    console.error("Error fetching scheme:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch scheme",
    });
  }
};

/* =========================================================
   GET FILTER FACETS
========================================================= */

const getFacets = async (_req, res) => {
  try {
    const [states, beneficiaries, ministries, applicationTypes] =
      await Promise.all([
        Scheme.distinct("state", {
          state: {
            $nin: [null, ""],
          },
        }),

        Scheme.distinct("beneficiaryTags"),

        Scheme.distinct("ministry", {
          ministry: {
            $nin: [null, ""],
          },
        }),

        Scheme.distinct("applicationType"),
      ]);

    const cleanArray = (values) => {
      return values
        .filter(Boolean)
        .map(String)
        .map((value) => value.trim())
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b));
    };

    res.json({
      success: true,

      facets: {
        /* EXACTLY 15 CATEGORIES */
        categories: CATEGORIES,

        states: cleanArray(states),

        beneficiaries: cleanArray(beneficiaries),

        ministries: cleanArray(ministries),

        applicationTypes: cleanArray(applicationTypes),
      },
    });
  } catch (error) {
    console.error("Error fetching facets:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch filter options",
    });
  }
};

/* =========================================================
   TYPO-TOLERANT SEARCH HELPERS
========================================================= */

const normalizeSearchWords = (value) =>
  String(value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

// Levenshtein distance: number of single-character edits between two words.
const getEditDistance = (first, second) => {
  if (first === second) return 0;
  if (!first.length) return second.length;
  if (!second.length) return first.length;

  let previous = Array.from({ length: second.length + 1 }, (_, i) => i);

  for (let i = 1; i <= first.length; i++) {
    const current = [i];

    for (let j = 1; j <= second.length; j++) {
      const cost = first[i - 1] === second[j - 1] ? 0 : 1;
      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + cost
      );
    }

    previous = current;
  }

  return previous[second.length];
};

// Short words are kept strict to avoid matching unrelated schemes.
const allowedEditDistance = (word) => {
  if (word.length <= 3) return 0;
  if (word.length <= 7) return 1;
  return 2;
};

const collectFieldWords = (document, fields) => {
  const values = fields.map((field) => document[field]);
  return normalizeSearchWords(
    values
      .flat(Infinity)
      .filter((value) => value !== null && value !== undefined)
      .join(" ")
  );
};

/*
 * Returns a ranking score when every query word has a close spelling match.
 * Scheme-name matches receive priority over matches in descriptions/details.
 */
const getFuzzyMatchScore = (scheme, queryWords) => {
  const titleWords = collectFieldWords(scheme, ["schemeName"]);
  const otherWords = collectFieldWords(
    scheme,
    textFields.filter((field) => field !== "schemeName")
  );

  let totalScore = 0;

  for (const queryWord of queryWords) {
    const maxDistance = allowedEditDistance(queryWord);
    let bestDistance = Infinity;
    let titleMatch = false;

    for (const candidate of titleWords) {
      if (Math.abs(candidate.length - queryWord.length) > maxDistance) continue;
      const distance = getEditDistance(queryWord, candidate);
      if (distance < bestDistance) {
        bestDistance = distance;
        titleMatch = true;
      }
      if (distance === 0) break;
    }

    if (bestDistance > maxDistance) {
      titleMatch = false;
      for (const candidate of otherWords) {
        if (Math.abs(candidate.length - queryWord.length) > maxDistance) continue;
        const distance = getEditDistance(queryWord, candidate);
        if (distance < bestDistance) bestDistance = distance;
        if (distance === 0) break;
      }
    }

    // Every typed word must match a word in the scheme data.
    if (bestDistance > maxDistance) return null;

    totalScore += bestDistance / Math.max(queryWord.length, 1);
    if (!titleMatch) totalScore += 0.15;
  }

  return totalScore / queryWords.length;
};

/* =========================================================
   SEARCH SCHEMES + PAGINATION
========================================================= */

const searchSchemes = async (req, res) => {
  try {
    const limit = PAGE_SIZE;
    const requestedPage = parseInt(req.query.page, 10) || 1;
    const page = Math.max(1, requestedPage);
    const searchText = clean(req.query.q);
    const query = buildSearchQuery(req.query);

    let total = await Scheme.countDocuments(query);
    let schemes = [];
    let totalPages = 1;
    let safePage = 1;

    if (total > 0 || !searchText) {
      // Preserve the existing exact/partial, filter, and pagination behavior.
      totalPages = Math.max(1, Math.ceil(total / limit));
      safePage = Math.min(page, totalPages);
      const skip = (safePage - 1) * limit;

      schemes = await Scheme.find(query)
        .sort({ schemeName: 1, _id: 1 })
        .skip(skip)
        .limit(limit)
        .lean();
    } else {
      /*
       * No literal/partial result was found. Retry with spelling tolerance.
       * The other filters are retained; only the text query is removed.
       * This fallback is useful for queries such as "anapurna jojana".
       */
      const queryWords = normalizeSearchWords(searchText);
      const nonTextQuery = buildSearchQuery({ ...req.query, q: "" });

      if (queryWords.length > 0) {
        const candidates = await Scheme.find(nonTextQuery)
          .select(`_id ${textFields.join(" ")}`)
          .lean();

        const ranked = candidates
          .map((scheme) => ({
            id: scheme._id,
            score: getFuzzyMatchScore(scheme, queryWords),
            name: String(scheme.schemeName || ""),
          }))
          .filter((item) => item.score !== null)
          .sort((a, b) => {
            if (req.query.sort === "name") {
              return a.name.localeCompare(b.name);
            }
            return a.score - b.score || a.name.localeCompare(b.name);
          });

        total = ranked.length;
        totalPages = Math.max(1, Math.ceil(total / limit));
        safePage = Math.min(page, totalPages);

        const skip = (safePage - 1) * limit;
        const pageIds = ranked.slice(skip, skip + limit).map((item) => item.id);

        if (pageIds.length > 0) {
          const pageDocuments = await Scheme.find({ _id: { $in: pageIds } }).lean();
          const documentsById = new Map(
            pageDocuments.map((document) => [String(document._id), document])
          );
          schemes = pageIds
            .map((id) => documentsById.get(String(id)))
            .filter(Boolean);
        }
      }
    }

    res.json({
      success: true,
      count: total,
      schemes,
      page: safePage,
      limit,
      totalPages,
    });
  } catch (error) {
    console.error("Error searching schemes:", error);

    res.status(500).json({
      success: false,
      message: "Failed to search schemes",
    });
  }
};

/* =========================================================
   GET HOME STATISTICS
========================================================= */

const getSchemeStats = async (_req, res) => {
  try {
    const [total, central] = await Promise.all([
      Scheme.countDocuments({}),

      Scheme.countDocuments({
        $expr: {
          $eq: [
            {
              $toLower: {
                $trim: {
                  input: {
                    $ifNull: ["$state", ""],
                  },
                },
              },
            },
            "central",
          ],
        },
      }),
    ]);

    const stateUT = total - central;

    res.json({
      success: true,

      stats: {
        total,
        central,
        stateUT,
      },
    });
  } catch (error) {
    console.error("Error fetching scheme stats:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch scheme statistics",
    });
  }
};

/* =========================================================
   GET CATEGORY COUNTS
========================================================= */

const getCategoryCounts = async (_req, res) => {
  try {
    const counts = {};

    await Promise.all(
      CATEGORIES.map(async (category) => {
        const regex = categoryRegex(category);

        const count = await Scheme.countDocuments({
          $or: [{ categoryTags: regex }, { schemeCategory: regex }],
        });

        counts[category] = count;
      })
    );

    res.json({
      success: true,
      counts,
    });
  } catch (error) {
    console.error("Error fetching category counts:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch category counts",
    });
  }
};

/* =========================================================
   GET POPULAR SCHEMES
========================================================= */

const getPopularSchemes = async (_req, res) => {
  try {
    const schemes = await Scheme.find({})
      .sort({
        searchCount: -1,
        schemeName: 1,
      })
      .limit(10)
      .lean();

    res.json({
      success: true,
      count: schemes.length,
      schemes,
    });
  } catch (error) {
    console.error("Error fetching popular schemes:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch popular schemes",
    });
  }
};

/* =========================================================
   FORM MATCHING - FORM NORMALIZATION
========================================================= */

const asList = (value) =>
  Array.isArray(value)
    ? value.map(clean).filter(Boolean)
    : clean(value)
    ? [clean(value)]
    : [];

const normalizeForm = (body = {}) => ({
  age: Number(body.age) > 0 ? Number(body.age) : null,

  gender: clean(body.gender).toLowerCase(),

  state: clean(body.state),

  area: clean(body.area).toLowerCase(),

  /* one or more categories (older saved answers send a single text) */
  categories: asList(body.categories ?? body.category),

  /* optional: what the user needs (scholarship, loan, pension ...) */
  needs: asList(body.needs).map((v) => v.toLowerCase()),

  /* "individual" | "family" | "business" | "group" | "organisation"
     (older saved answers send the old beneficiary names) */
  applyingAs: clean(body.applyingAs || body.beneficiaryType).toLowerCase(),

  disability: clean(body.disability).toLowerCase(),

  student: clean(body.student).toLowerCase(),

  incomeRange: clean(body.incomeRange),

  bpl: clean(body.bpl).toLowerCase(),

  /* sc | st | obc | general | ews */
  caste: clean(body.caste).toLowerCase(),

  /* yes | no */
  minority: clean(body.minority).toLowerCase(),

  /* unmarried | married | widowed | divorced */
  maritalStatus: clean(body.maritalStatus).toLowerCase(),

  occupations: asList(body.occupations).map((v) => v.toLowerCase()),

  /* school-1-8 | school-9-12 | iti-diploma | graduate | postgraduate */
  educationLevel: clean(body.educationLevel).toLowerCase(),

});

/* =========================================================
   MATCH ENGINE
   Eligibility filtering + weighted percentage scoring.

   How it works
   1. HARD FILTERS  - a scheme is removed completely when the user
      clearly cannot be eligible (wrong gender, outside the age range,
      another state's scheme, income above the limit, ...).
   2. WEIGHTED SCORE - the remaining schemes are scored out of 100.
      Only the questions the user actually answered are counted, so
      the score is always  earned points / available points * 100
      and can never be more than 100%.
   3. THRESHOLD - only schemes with a score >= MIN_MATCH_PERCENT are
      recommended.
========================================================= */

/* ---------------------------------------------------------
   WEIGHTS  (must add up to exactly 100)

   Relevance          category 18, state 14, need 8, applying-as 6
   Who the user is    occupation 10, gender 8, age 8, caste 6,
                      income 6, disability 4, education 4, BPL 3,
                      student 3, area 2

   Only the questions the user answered are counted.

   HARD FILTERS remove a scheme completely when the user clearly cannot
   be eligible (wrong gender, age outside the range, another state,
   income above the limit, another social category, minority-only,
   widow-only, category not chosen ...).

   SOFT MISSES (occupation, education level, need, applying-as) do not
   remove a scheme, but they move it from "Best matches" to
   "Also worth checking".
--------------------------------------------------------- */
const WEIGHTS = {
  category: 18,
  state: 14,
  occupation: 10,
  need: 8,
  gender: 8,
  age: 8,
  income: 6,
  beneficiary: 6,
  caste: 6,
  disability: 4,
  education: 4,
  bpl: 3,
  student: 3,
  area: 2,
};

const weightTotal = Object.values(WEIGHTS).reduce((a, b) => a + b, 0);
if (weightTotal !== 100) {
  console.warn(`[matchEngine] WEIGHTS add up to ${weightTotal}, not 100`);
}

/* ---------------------------------------------------------
   TUNING VALUES
--------------------------------------------------------- */
const MIN_MATCH_PERCENT = 90; /* "Best matches" tier */
const RELATED_MIN_PERCENT = 70; /* "Also worth checking" tier (still passes every hard filter) */

/* Credit when the scheme has NO restriction for a question
   (it is open to everyone, so the user is eligible but it is not
   specially made for them). */
const OPEN_CREDIT = 1;

/* Credit for a Central scheme when the user chose a state
   (central schemes are valid in every state). */
const CENTRAL_CREDIT = 1;

/* Income limits below this are almost always parsing mistakes. */
const MIN_RELIABLE_INCOME = 10000;

/* =========================================================
   TEXT HELPERS
========================================================= */

const normState = (value) =>
  clean(value).toLowerCase().replace(/&/g, "and").replace(/\s+/g, " ");

const FEMALE_RE = /\b(women|woman|female|girls?)\b/;
const MALE_RE = /\b(men|man|male|boys?)\b/;
const TRANS_RE = /transgender|third gender/;

const DISABILITY_RE =
  /disab|divyang|handicap|differently[- ]abled|visually impaired|\bpwd\b/;
const BPL_RE = /\bbpl\b|below poverty|poverty line/;
const STUDENT_RE = /student|school|college|scholarship|education/;

const STUDENT_ONLY_RE = /student|scholarship/;

/* Benefit type is NOT stored in the data, so it is estimated from the
   benefits text: money -> "Cash", goods/services -> "In Kind", both ->
   "Composite", unclear -> no type. */
const CASH_RE =
  /₹|\brs\.?\s*\d|\binr\b|financial assistance|financial aid|\bcash\b|stipend|scholarship|subsid|\bgrant\b|pension|\bloan|incentive|allowance|honorarium|reimburs|compensation|direct benefit transfer|\bdbt\b/;
const KIND_RE =
  /\bfree\b|\bkit\b|equipment|supplied|distribut|\btraining\b|coaching|accommodation|hostel|\bfood\b|\bration|bicycle|laptop|tablet|uniform|textbook|treatment|medical care|health ?care|\bseeds?\b|fertili[sz]er|\btools?\b|cylinder|connection|toilet|housing|house construction/;

const classifyBenefit = (text) => {
  const cash = CASH_RE.test(text);
  const kind = KIND_RE.test(text);
  if (cash && kind) return "Composite";
  if (cash) return "Cash";
  if (kind) return "In Kind";
  return null;
};
const SENIOR_ONLY_RE = /senior citizens?|elderly|old[- ]age/;

/* State values that mean "valid in every state" */
const OPEN_STATE_KEYS = new Set(["central", "all", "all india", "india", "pan india"]);

const MATCH_CATEGORY_ALIASES = {
  finance: "banking,financial",
  "skill development": "skills & employment",
};

/* =========================================================
   SCHEME GENDER
   Returns "female" | "male" | "transgender" | null (open to all).

   The importer marks a scheme "female" as soon as the eligibility
   text mentions "women" anywhere, so we re-check with stricter rules:
   1. wording like "men and women" / "all genders" -> open to all
   2. scheme name / beneficiary type clearly names one group -> restricted
   3. stored gender is trusted only when the eligibility text states it
      as a requirement ("must be a woman", "women aged ...") or does
      not mention the opposite group at all
========================================================= */

const BOTH_GENDERS_RE =
  /\b(men and women|women and men|male and female|female and male|male or female|female or male|men or women|women or men|boys and girls|girls and boys|irrespective of (their )?gender|all genders?|any gender|both genders?)\b/;

const STRICT_GENDER_RE = {
  female:
    /(must|should|has to|have to|needs to) be (a |an )?(woman|women|female|girl|widow)|\bonly (for )?(women|woman|female|girls?)\b|\b(women|woman|female|girls?)s? only\b|\bfor (all )?(women|girls)\b|\b(women|woman|female|girl)s? (aged|between|belonging|residing|above|below|of age)\b|\bfemale (applicant|candidate|student|beneficiar)|\b(applicant|beneficiary) (is|being) (a )?(woman|female|girl)\b/,
  male:
    /(must|should|has to|have to|needs to) be (a |an )?(man|male|boy)\b|\bonly (for )?(men|male|boys?)\b|\b(men|male|boys?) only\b|\bmale (applicant|candidate|student|beneficiar)/,
  transgender: /\btransgender\b|\bthird gender\b/,
};

const detectSchemeGender = (doc, strongText) => {
  const eligText = clean(doc.eligibility).toLowerCase();

  /* 1. explicitly open to everyone */
  if (BOTH_GENDERS_RE.test(`${eligText} ${strongText}`)) return null;

  /* 2. name / beneficiary type clearly names one group */
  if (TRANS_RE.test(strongText)) {
    if (!FEMALE_RE.test(strongText) && !MALE_RE.test(strongText)) {
      return "transgender";
    }
  } else {
    const f = FEMALE_RE.test(strongText);
    const m = MALE_RE.test(strongText);
    if (f && !m) return "female";
    if (m && !f) return "male";
  }

  /* 3. stored gender, confirmed by the eligibility text */
  const stored = clean(doc.eligibilityGender).toLowerCase();
  if (!STRICT_GENDER_RE[stored]) return null;

  if (STRICT_GENDER_RE[stored].test(eligText)) return stored;

  const ef = FEMALE_RE.test(eligText);
  const em = MALE_RE.test(eligText);
  const mentionsOpposite =
    stored === "female" ? em : stored === "male" ? ef : ef || em;

  return mentionsOpposite ? null : stored;
};

/* =========================================================
   WHO / WHAT A SCHEME IS WRITTEN FOR
   (social category, minority, marital status, occupation,
    education level, what it gives, who applies)
========================================================= */

const CASTE_GROUPS = {
  sc: { words: /scheduled castes?|\bdalit/i, tokens: /\bSCs?\b/ },
  st: { words: /scheduled tribes?|\btribal|adivasi|\bPVTG/i, tokens: /\bSTs?\b/ },
  obc: {
    words: /other backward|backward classes?|denotified|nomadic tribes?/i,
    tokens: /\b(OBCs?|EBCs?|MBCs?|DNTs?)\b/,
  },
  ews: {
    words: /economically weaker|general (category|caste|class)|\bunreserved/i,
    tokens: /\bEWS\b/,
  },
};

/* which scheme groups a user of each social category may use */
const CASTE_ACCEPTS = {
  sc: ["sc"],
  st: ["st"],
  obc: ["obc"],
  general: ["ews"],
  ews: ["ews"],
};

const CASTE_LABEL = {
  sc: "SC",
  st: "ST",
  obc: "OBC",
  general: "General category",
  ews: "EWS",
};

const casteGroupsIn = (text) => {
  const found = new Set();
  for (const [key, { words, tokens }] of Object.entries(CASTE_GROUPS)) {
    if (words.test(text) || tokens.test(text)) found.add(key);
  }
  return found;
};

/* "applicants must belong to SC/ST ..." written in the eligibility text */
const CASTE_REQUIRED_RE =
  /\b(must|should|has to|have to|need to)\b[^.\n]{0,40}\b(belong|be)\b[^.\n]{0,40}\b(scheduled castes?|scheduled tribes?|SC|ST|OBC|backward class)|\b(applicants?|beneficiar\w*|students?|candidates?)\b[^.\n]{0,40}\b(belong(ing)? to|from)\b[^.\n]{0,40}\b(scheduled|SC|ST|OBC|backward)/;

const MINORITY_RE =
  /\b(minorit(y|ies)|muslims?|christians?|sikhs?|buddhists?|jains?|parsis?|zoroastrians?)\b/i;
const MINORITY_NOT_RE =
  /circuit|heritage|monaster|tourism|pilgrim|temple|church|mosque|gurudwara|shrine/i;

const WIDOW_RE = /\bwidow/i;
/* "ex-servicemen/widows", "widows and ex-servicemen": shared with another group */
const WIDOW_SHARED_RE =
  /ex-?servicem\w*\s*(\/|and|&|,)\s*widow|widows?\s*(\/|and|&|,)\s*ex-?servicem/i;
const DIVORCED_RE = /divorc|deserted|separated|abandoned/i;
const UNMARRIED_OK_RE = /unmarried|single (women|woman|mother|parent)/i;

const OCCUPATION_PATTERNS = {
  farmer: /\bfarmers?\b|cultivat|agricultur(ist|al labour)/i,
  fisherman: /fisher/i,
  worker:
    /\b(workers?|labou?rers?|artisans?|weavers?|craftsm[ae]n|handicraft|handloom)\b/i,
  entrepreneur:
    /entrepreneur|start-?up|\bmsme\b|self[- ]employ|micro[- ]enterprise/i,
  unemployed: /unemploy|jobless|job seeker/i,
  artist: /\bartists?\b|\bfolk\b|\bpainters?\b|musician|performing art/i,
  sportsperson: /sportsperson|sports ?persons?|\bathletes?\b|\bplayers?\b/i,
  teacher: /\bteachers?\b|\beducators?\b/i,
  exserviceman: /ex-?servicem|veteran|armed forces/i,
};

const EDUCATION_PATTERNS = {
  "school-1-8":
    /\bclass(es)? (i|ii|iii|iv|v|vi|vii|viii|[1-8])\b|\belementary\b|\bprimary (school|education|level|class)|pre[- ]?matric/i,
  "school-9-12":
    /\bclass(es)? (9|10|11|12|ix|x|xi|xii)\b|\b(higher )?secondary (school|education|level)|\bintermediate\b|\bmatriculation\b|\bsslc\b|\bhsc\b|pre[- ]?matric|post[- ]?matric/i,
  "iti-diploma": /\biti\b|\bdiploma\b|\bpolytechnic\b|post[- ]?matric/i,
  graduate:
    /\bgraduat(e|ion)\b|\bundergraduate\b|\bdegree (course|programme|program)|\bb\.?tech\b|\bbachelor|\bmbbs\b|post[- ]?matric/i,
  postgraduate:
    /post[- ]?graduat|\bmaster'?s\b|\bm\.?tech\b|\bm\.?sc\b|\bph\.?d\b|\bdoctoral\b|post[- ]?matric/i,
};

const NEED_PATTERNS = {
  scholarship: /scholarship|fellowship|stipend/,
  loan: /\bloans?\b|credit|interest subvention/,
  subsidy: /subsid/,
  pension: /pension/,
  insurance: /insurance/,
  marriage: /marriage|kanyadan|wedding/,
  housing: /\bhous(e|ing)\b|\bawas\b|shelter/,
  training: /training|skill|apprentice|coaching/,
  health: /treatment|hospital|medical|surgery|health|medicine/,
  maternity: /maternity|pregnan|newborn|lactating|delivery/,
  equipment:
    /equipment|\bkits?\b|\btools?\b|machinery|appliance|assistive|bicycle|laptop|tablet|sewing machine/,
  farm: /irrigation|\bseeds?\b|fertili[sz]er|\bcrop|livestock|dairy|fisheries|tractor|\bfarm/,
  business: /start-?up|entrepreneur|enterprise|\bmsme\b|self[- ]employment/,
};

/* who applies: matches the "Applying as" answer */
const APPLYING_AS_PATTERNS = {
  individual: /\bindividual\b/,
  family: /\bfamily\b/,
  business: /business entity|industries|\bmsme\b|enterprise/,
  group: /self help|\bshgs?\b|joint liability|\bjlgs?\b|\bgroups?\b/,
  organisation:
    /\bngo\b|\btrust\b|societ|institution|university|government organi[sz]ation|state government|village|panchayat/,
};

/* answers saved by the old wizard */
const LEGACY_APPLYING_AS = {
  "business entity": "business",
  "self help groups (shgs)": "group",
  "registered societies": "organisation",
  "university / institution": "organisation",
};

const buildTargetMeta = (doc) => {
  const strongRaw = [
    doc.schemeName,
    doc.beneficiaryType,
    (doc.beneficiaryTags || []).join(" "),
    doc.shortDescription,
  ]
    .filter(Boolean)
    .join(" ");

  const eligRaw = clean(doc.eligibility).slice(0, 2500);
  const needText = [doc.schemeName, doc.shortDescription, doc.benefits]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const studentOnly = /student|scholarship/i.test(strongRaw);

  /* --- social category --- */
  const strongGroups = casteGroupsIn(strongRaw);
  const casteTarget = strongGroups.size > 0 || CASTE_REQUIRED_RE.test(eligRaw);
  const casteGroups = casteTarget
    ? new Set([...strongGroups, ...casteGroupsIn(eligRaw)])
    : new Set();

  if (casteTarget) {
    const stored = clean(doc.eligibilityCaste).toLowerCase();
    if (stored === "sc" || stored === "st" || stored === "obc") {
      casteGroups.add(stored);
    }
  }

  /* --- minority / marital status ---
     A scheme is only treated as "minority only" / "widows only" when its
     NAME or applicant type says so and it is not shared with other groups
     (e.g. "Backward Classes and Minorities" or "ex-servicemen and widows"
     must stay visible to everyone who qualifies under the other group). */
  const nameRaw = [doc.schemeName, doc.beneficiaryType].filter(Boolean).join(" ");

  const minorityMention =
    /\bminorit/i.test(strongRaw) ||
    (MINORITY_RE.test(doc.schemeName || "") &&
      !MINORITY_NOT_RE.test(doc.schemeName || ""));
  const minorityOnly = minorityMention && strongGroups.size === 0;

  const widowTarget = WIDOW_RE.test(nameRaw) && !WIDOW_SHARED_RE.test(nameRaw);
  const divorcedTarget = DIVORCED_RE.test(nameRaw);

  /* --- occupation (scholarships mention parents' jobs, so skip those) --- */
  const occupations = new Set();
  if (!studentOnly) {
    for (const [key, re] of Object.entries(OCCUPATION_PATTERNS)) {
      if (re.test(strongRaw)) occupations.add(key);
    }
  }

  /* --- education level --- */
  const levelText = `${strongRaw} ${eligRaw.slice(0, 1200)}`;
  const levels = new Set();
  for (const [key, re] of Object.entries(EDUCATION_PATTERNS)) {
    if (re.test(levelText)) levels.add(key);
  }

  /* --- what it gives --- */
  const needs = new Set();
  for (const [key, re] of Object.entries(NEED_PATTERNS)) {
    if (re.test(needText)) needs.add(key);
  }

  /* --- who applies --- */
  const benText = `${doc.beneficiaryType || ""} ${(doc.beneficiaryTags || []).join(" ")}`.toLowerCase();
  const beneficiaryKinds = new Set();
  if (/\ball\b/.test(benText)) beneficiaryKinds.add("all");
  for (const [key, re] of Object.entries(APPLYING_AS_PATTERNS)) {
    if (re.test(benText)) beneficiaryKinds.add(key);
  }

  return {
    casteTarget,
    casteGroups,
    minorityMention,
    minorityOnly,
    widowTarget,
    divorcedTarget,
    unmarriedOk: UNMARRIED_OK_RE.test(nameRaw),
    occupations,
    levels,
    needs,
    beneficiaryKinds,
  };
};

/* =========================================================
   BUILD ONE INDEX ENTRY'S METADATA (done once per scheme)
========================================================= */

const buildBaseMeta = (doc) => {
  const strong = [
    doc.schemeName,
    doc.beneficiaryType,
    (doc.beneficiaryTags || []).join(" "),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const body = [
    doc.shortDescription,
    doc.details,
    doc.benefits,
    doc.eligibility,
    doc.tags,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const full = `${strong} ${body}`;

  const strongRural = /\brural\b/.test(strong);
  const strongUrban = /\burban\b/.test(strong);
  const residenceStrong =
    strongRural && !strongUrban ? "rural" : strongUrban && !strongRural ? "urban" : null;

  const residenceRaw = clean(doc.eligibilityResidence).toLowerCase();
  const residence = residenceRaw.includes("rural")
    ? "rural"
    : residenceRaw.includes("urban")
    ? "urban"
    : null;

  const incomeMax =
    doc.eligibilityIncomeMax != null &&
    doc.eligibilityIncomeMax >= MIN_RELIABLE_INCOME
      ? doc.eligibilityIncomeMax
      : null;

  return {
    state: normState(doc.state),
    gender: detectSchemeGender(doc, strong),
    ageMin: doc.eligibilityAgeMin ?? null,
    ageMax: doc.eligibilityAgeMax ?? null,
    incomeMax,
    residence,
    residenceStrong,

    disabilityOnly: DISABILITY_RE.test(strong),
    disabilityMention:
      doc.eligibilityDisability === true || DISABILITY_RE.test(full),

    bplOnly: BPL_RE.test(strong),
    bplMention: doc.eligibilityBpl === true || BPL_RE.test(full),

    studentOnly: STUDENT_ONLY_RE.test(strong),
    studentMention: STUDENT_RE.test(full),

    seniorOnly: SENIOR_ONLY_RE.test(strong),

    dbt: /direct benefit transfer|\bdbt\b/.test(full),

    benefitType: classifyBenefit(clean(doc.benefits).toLowerCase()),
  };
};

const buildMeta = (doc) => ({
  ...buildBaseMeta(doc),
  ...buildTargetMeta(doc),
});

/* Prints how many schemes carry each restriction, so the weights
   can be reviewed against the real data. */
const logCoverage = (entries) => {
  const total = entries.length || 1;
  const pct = (fn) =>
    `${((entries.filter(fn).length / total) * 100).toFixed(1)}%`;

  console.log("Match index coverage (share of schemes with the rule):");
  console.log(`  gender restricted : ${pct((e) => e.meta.gender)}`);
  console.log(
    `  age range given   : ${pct(
      (e) => e.meta.ageMin != null || e.meta.ageMax != null
    )}`
  );
  console.log(`  income limit given: ${pct((e) => e.meta.incomeMax != null)}`);
  console.log(`  rural/urban only  : ${pct((e) => e.meta.residence)}`);
  console.log(`  disability only   : ${pct((e) => e.meta.disabilityOnly)}`);
  console.log(`  BPL mentioned     : ${pct((e) => e.meta.bplMention)}`);
  console.log(`  student only      : ${pct((e) => e.meta.studentOnly)}`);
  console.log(`  online apply      : ${pct((e) => e.light.hasOnlineApply)}`);
};

/* =========================================================
   FORM -> CONTEXT (done once per request)
========================================================= */

const incomeBounds = (range) => {
  if (!range || range === "unknown") return null;

  if (range.endsWith("+")) {
    const low = Number(range.replace("+", ""));
    return Number.isFinite(low) && low > 0 ? { low, high: Infinity } : null;
  }

  const parts = range.split("-").map(Number);

  return parts.length === 2 && parts.every(Number.isFinite)
    ? { low: parts[0], high: parts[1] }
    : null;
};

const yesNo = (value) => {
  const v = clean(value).toLowerCase();
  return v === "yes" || v === "no" ? v : "";
};

const prepareForm = (form) => {
  const categoryLabels = (form.categories || []).slice(0, 5);
  const categories = categoryLabels
    .map((label) => label.toLowerCase())
    .map((key) => MATCH_CATEGORY_ALIASES[key] || key);

  const rawGender = clean(form.gender).toLowerCase();
  const gender =
    rawGender === "male" || rawGender === "female"
      ? rawGender
      : rawGender && rawGender !== "prefer-not-to-say"
      ? "transgender"
      : "";

  const area = clean(form.area).toLowerCase();

  /* "Applying as": the old wizard saved Artists / Sportsperson here */
  const rawApplying = clean(form.applyingAs).toLowerCase();
  const applyingAs = LEGACY_APPLYING_AS[rawApplying] || rawApplying;

  const occupations = [...(form.occupations || [])];
  if (rawApplying === "artists") occupations.push("artist");
  if (rawApplying === "sportsperson") occupations.push("sportsperson");

  const student = yesNo(form.student);

  const ctx = {
    categoryLabels,
    categories,

    needs: (form.needs || []).filter((key) => NEED_PATTERNS[key]),

    state: normState(form.state),

    applyingAs: APPLYING_AS_PATTERNS[applyingAs] ? applyingAs : "",

    gender,
    age: form.age || null,
    income: incomeBounds(clean(form.incomeRange)),
    area: area.includes("rural") ? "rural" : area.includes("urban") ? "urban" : "",

    disability: yesNo(form.disability),
    student,
    bpl: yesNo(form.bpl),

    caste: CASTE_ACCEPTS[form.caste] ? form.caste : "",
    minority: yesNo(form.minority),
    maritalStatus: ["unmarried", "married", "widowed", "divorced"].includes(
      form.maritalStatus
    )
      ? form.maritalStatus
      : "",
    occupations: occupations.filter(Boolean),
    education: student === "yes" && EDUCATION_PATTERNS[form.educationLevel]
      ? form.educationLevel
      : "",
  };

  ctx.hasUserSignals = Boolean(
    ctx.categories.length ||
      ctx.needs.length ||
      ctx.state ||
      ctx.applyingAs ||
      ctx.gender ||
      ctx.age ||
      ctx.income ||
      ctx.area ||
      ctx.disability ||
      ctx.student ||
      ctx.bpl ||
      ctx.caste ||
      ctx.minority ||
      ctx.maritalStatus ||
      ctx.occupations.length ||
      ctx.education
  );

  return ctx;
};

/* =========================================================
   EVALUATE ONE SCHEME
   Returns null  -> user is NOT eligible (scheme is removed)
   Returns { score (0-100), reasons } otherwise
========================================================= */

const evaluateScheme = (entry, ctx) => {
  const { light: scheme, categoryText, meta } = entry;

  let earned = 0;
  let available = 0;
  let tailored = 0; /* answers the scheme is specifically written for */
  let softMiss = 0; /* answers the scheme does not fit (not a hard "no") */
  const reasons = [];

  /* fraction: 0..1 of that criterion's weight that is earned.
     "tailored" = the scheme states a rule that matches the user
     (open-to-everyone schemes and Central schemes are not tailored). */
  const add = (key, fraction, reason, isTailored = fraction === 1 && Boolean(reason)) => {
    const weight = WEIGHTS[key];
    available += weight;
    earned += weight * fraction;
    if (fraction === 1 && reason) reasons.push(reason);
    if (isTailored) tailored += 1;
  };

  const softFail = (key) => {
    available += WEIGHTS[key];
    softMiss += 1;
  };

  /* ---------- HARD FILTERS + SCORING ---------- */

  /* CATEGORY - the category the user chose is REQUIRED */
  if (ctx.categories.length) {
    const hit = ctx.categories.findIndex((name) => categoryText.includes(name));
    if (hit === -1) return null;
    add("category", 1, ctx.categoryLabels[hit]);
  }

  /* STATE - another state's scheme is not usable by this user */
  if (ctx.state) {
    if (!meta.state) {
      add("state", OPEN_CREDIT);
    } else if (meta.state === ctx.state) {
      add("state", 1, "Available in your state");
    } else if (OPEN_STATE_KEYS.has(meta.state)) {
      add("state", CENTRAL_CREDIT, "Central scheme open to all states", false);
    } else {
      return null;
    }
  }

  /* GENDER - a female-only scheme is never shown to a male user.
     Transgender users are never hidden: other-gender schemes are only
     moved to "Also worth checking". */
  if (ctx.gender) {
    if (!meta.gender) {
      add("gender", OPEN_CREDIT);
    } else if (meta.gender === ctx.gender) {
      add("gender", 1, `Designed for ${meta.gender} applicants`);
    } else if (ctx.gender === "transgender") {
      softFail("gender");
    } else {
      return null;
    }
  }

  /* AGE - must be inside the stated range */
  if (ctx.age) {
    if (ctx.age < 18 && (meta.widowTarget || meta.seniorOnly)) return null;

    const hasRange = meta.ageMin != null || meta.ageMax != null;

    if (hasRange) {
      if (
        (meta.ageMin != null && ctx.age < meta.ageMin) ||
        (meta.ageMax != null && ctx.age > meta.ageMax)
      ) {
        return null;
      }
      add("age", 1, "Your age fits the eligible range");
    } else if (meta.seniorOnly) {
      if (ctx.age < 50) return null;
      if (ctx.age >= 60) add("age", 1, "For senior citizens");
      else add("age", 0.5);
    } else {
      add("age", OPEN_CREDIT);
    }
  }

  /* SOCIAL CATEGORY - a scheme written for SC / ST / OBC / EWS only
     is hidden from everyone outside those groups */
  if (ctx.caste) {
    if (!meta.casteTarget) {
      add("caste", OPEN_CREDIT);
    } else {
      const accepted = [ctx.caste, ...CASTE_ACCEPTS[ctx.caste]].filter((g) => g !== "general");
      if (accepted.some((group) => meta.casteGroups.has(group))) {
        add("caste", 1, `For ${CASTE_LABEL[ctx.caste]} applicants`);
      } else {
        return null;
      }
    }
  }

  /* MINORITY */
  if (ctx.minority === "yes" && meta.minorityMention) {
    tailored += 1;
    reasons.push("For minority communities");
  } else if (ctx.minority === "no" && meta.minorityOnly) {
    return null;
  }

  /* MARITAL STATUS - widow / deserted-women schemes */
  if (ctx.maritalStatus && (meta.widowTarget || meta.divorcedTarget)) {
    const ms = ctx.maritalStatus;
    const fitsWidow = meta.widowTarget && ms === "widowed";
    const fitsDivorced = meta.divorcedTarget && ms === "divorced";
    const fitsSingle = ms === "unmarried" && meta.unmarriedOk;

    if (fitsWidow || fitsDivorced || fitsSingle) {
      tailored += 1;
      reasons.push(ms === "widowed" ? "For widows" : "Matches your marital status");
    } else {
      return null;
    }
  }

  /* INCOME - user's income must not be above the scheme limit */
  if (ctx.income) {
    if (meta.incomeMax == null) {
      add("income", OPEN_CREDIT);
    } else if (ctx.income.low > meta.incomeMax) {
      return null;
    } else if (ctx.income.high <= meta.incomeMax) {
      add("income", 1, "Your income is within the limit");
    } else {
      add("income", 0.5);
    }
  }

  /* AREA - rural / urban */
  if (ctx.area) {
    if (!meta.residence) {
      add("area", OPEN_CREDIT);
    } else if (meta.residence === ctx.area) {
      add("area", 1, `${ctx.area === "rural" ? "Rural" : "Urban"} eligibility`);
    } else if (meta.residenceStrong === meta.residence) {
      /* the scheme name / beneficiary type itself says rural-only or urban-only */
      return null;
    } else {
      /* residence came only from a passing mention in the text -> no points, not removed */
      add("area", 0);
    }
  }

  /* DISABILITY */
  if (ctx.disability === "yes") {
    add(
      "disability",
      meta.disabilityMention ? 1 : 0.7,
      "Disability-related support"
    );
  } else if (ctx.disability === "no") {
    if (meta.disabilityOnly) return null;
    add("disability", 1);
  }

  /* STUDENT */
  if (ctx.student === "yes") {
    add(
      "student",
      meta.studentMention ? 1 : 0.6,
      "Education / student relevance"
    );
  } else if (ctx.student === "no") {
    if (meta.studentOnly) return null;
    add("student", 1);
  }

  /* BPL */
  if (ctx.bpl === "yes") {
    add("bpl", meta.bplMention ? 1 : 0.7, "BPL-related eligibility");
  } else if (ctx.bpl === "no") {
    if (meta.bplOnly) return null;
    add("bpl", meta.bplMention ? 0 : 1);
  }

  /* ---------- SOFT MATCHES (never remove, but move to "Also worth checking") ---------- */

  /* OCCUPATION */
  if (ctx.occupations.length) {
    if (!meta.occupations.size) {
      add("occupation", OPEN_CREDIT);
    } else if (ctx.occupations.some((job) => meta.occupations.has(job))) {
      add("occupation", 1, "Matches your occupation");
    } else {
      softFail("occupation");
    }
  }

  /* EDUCATION LEVEL */
  if (ctx.education) {
    if (!meta.levels.size) {
      add("education", OPEN_CREDIT);
    } else if (meta.levels.has(ctx.education)) {
      add("education", 1, "Fits your education level");
    } else {
      softFail("education");
    }
  }

  /* NEED - scholarship, loan, pension ... */
  if (ctx.needs.length) {
    if (ctx.needs.some((key) => meta.needs.has(key))) {
      add("need", 1, "Matches what you need");
    } else {
      softFail("need");
    }
  }

  /* APPLYING AS - individual, family, business, group, organisation */
  if (ctx.applyingAs) {
    if (!meta.beneficiaryKinds.size || meta.beneficiaryKinds.has("all")) {
      add("beneficiary", OPEN_CREDIT);
    } else if (meta.beneficiaryKinds.has(ctx.applyingAs)) {
      add("beneficiary", 1, "Open to your type of applicant", ctx.applyingAs !== "individual");
    } else {
      softFail("beneficiary");
    }
  }

  const score = available
    ? Math.min(100, Math.round((earned / available) * 100))
    : 0;

  return {
    score,
    tailored,
    softMiss,
    reasons: reasons.slice(0, 4),
  };
};

/* =========================================================
   IN-MEMORY MATCH INDEX

   Schemes are loaded from MongoDB ONCE. The lowercase text,
   the eligibility metadata (gender, age, income, ...) and a light
   copy of every scheme are built ONCE, so each /match request only
   runs a fast loop in memory.
========================================================= */

/* Max characters kept for long text fields in /match responses.
   Full text is still available from getSchemeBySlug / getSchemeById. */
const TRIM_LIMITS = {
  details: 300,
  benefits: 300,
  eligibility: 300,
  documents: 300,
  application: 600,
  applicationNote: 300,
};

const shorten = (value, max) => {
  if (typeof value !== "string") return value;
  return value.length > max ? `${value.slice(0, max).trimEnd()}...` : value;
};

const toLightScheme = (doc) => {
  const light = { ...doc };

  for (const [field, max] of Object.entries(TRIM_LIMITS)) {
    if (light[field] != null) {
      light[field] = shorten(light[field], max);
    }
  }

  return light;
};

/* The results page writes some categories with a space after the comma
   ("Agriculture, Rural & Environment") while the data has none
   ("Agriculture,Rural & Environment"). Compare them in one form. */
const normCat = (value) =>
  String(value ?? "")
    .toLowerCase()
    .replace(/\s*,\s*/g, ",")
    .trim();

/* Category name as the results page writes it */
const toDisplayCategory = (value) =>
  String(value ?? "").replace(/,(?!\s)/g, ", ");

const buildIndex = async () => {
  console.time("match-index-build");

  const docs = await Scheme.find({}).lean();

  const index = docs.map((doc) => ({
    light: toLightScheme(doc),

    categoryText: `${doc.schemeCategory || ""} ${(
      doc.categoryTags || []
    ).join(" ")}`.toLowerCase(),

    beneficiaryText: `${doc.beneficiaryType || ""} ${(
      doc.beneficiaryTags || []
    ).join(" ")}`.toLowerCase(),

    meta: buildMeta(doc),

    categoryNorm: normCat(
      `${doc.schemeCategory || ""} ${(doc.categoryTags || []).join(" ")}`
    ),

    categoryDisplay: (doc.categoryTags || []).map(toDisplayCategory),

    searchText: [
      doc.schemeName,
      doc.shortDescription,
      doc.details,
      doc.benefits,
      doc.eligibility,
      doc.ministry,
      doc.department,
      doc.schemeCategory,
      Array.isArray(doc.tags) ? doc.tags.join(" ") : doc.tags,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase(),
  }));

  console.timeEnd("match-index-build");
  console.log(`Match index ready: ${index.length} schemes`);
  logCoverage(index);

  return index;
};

let indexPromise = null;

const getIndex = () => {
  if (!indexPromise) {
    indexPromise = buildIndex().catch((err) => {
      indexPromise = null; /* retry on next request if it failed */
      throw err;
    });
  }
  return indexPromise;
};

/* Call once after the DB connects, so the first user is not slow. */
const warmSchemeIndex = () => getIndex();

/* Call this (or restart the server) after re-importing the CSV. */
const refreshSchemeIndex = () => {
  indexPromise = null;
  return getIndex();
};

/* =========================================================
   MATCH SCHEMES

   1. Schemes the user cannot be eligible for are removed
      (wrong gender, age outside range, other state, ...).
   2. The rest get a score out of 100 (see the MATCH ENGINE section above).
   3. Only schemes scoring >= MIN_MATCH_PERCENT are returned
      (no fixed limit - the count depends on the data).
========================================================= */

const MAX_PAGE_SIZE = 50;

const asArray = (value) =>
  Array.isArray(value)
    ? value.map(clean).filter(Boolean)
    : clean(value)
    ? [clean(value)]
    : [];

/* "quoted phrase" must appear exactly; every other word must appear too */
const parseSearch = (raw) => {
  const text = clean(raw).toLowerCase();
  if (!text) return [];

  const terms = [];

  const rest = text.replace(/["\u201c\u201d]([^"\u201c\u201d]+)["\u201c\u201d]/g, (_, phrase) => {
    const p = phrase.trim();
    if (p) terms.push(p);
    return " ";
  });

  rest.split(/\s+/).filter(Boolean).forEach((word) => terms.push(word));

  return terms;
};

const isCentralScheme = (scheme) =>
  String(scheme.level || "").trim().toLowerCase() === "central";

const matchSchemes = async (req, res) => {
  try {
    const body = req.body || {};

    const form = normalizeForm(body);
    const ctx = prepareForm(form);

    /* ---- pagination / sort / filters sent by the results page ---- */

    const limit = Math.min(
      MAX_PAGE_SIZE,
      Math.max(1, parseInt(body.limit, 10) || PAGE_SIZE)
    );

    const requestedPage = Math.max(1, parseInt(body.page, 10) || 1);

    const sort = clean(body.sort).toLowerCase() === "name" ? "name" : "relevance";

    const filters = body.filters || {};
    const wantCategories = asArray(filters.category).map(normCat);
    const wantLevels = asArray(filters.level).map((v) => v.toLowerCase());
    const wantBenefits = asArray(filters.benefitType).map((v) => v.toLowerCase());
    const searchTerms = parseSearch(body.q);
    const wantDbt =
      filters.dbt === true ||
      ["yes", "true"].includes(clean(filters.dbt).toLowerCase());

    const emptyResponse = (message) =>
      res.json({
        success: true,
        count: 0,
        page: 1,
        limit,
        totalPages: 1,
        minMatchPercent: MIN_MATCH_PERCENT,
        schemes: [],
        facets: {
          category: {},
          level: { Central: 0, State: 0 },
          benefitType: { Cash: 0, "In Kind": 0, Composite: 0 },
          dbt: 0,
        },
        message,
      });

    /* Nothing answered -> nothing to match against */
    if (!ctx.hasUserSignals) {
      return emptyResponse("Answer at least one question to get matching schemes.");
    }

    const index = await getIndex();

    /* ---- 1. every scheme that clearly reaches the cut-off ---- */

    const matched = [];

    for (const entry of index) {
      const result = evaluateScheme(entry, ctx);

      if (result && result.score >= RELATED_MIN_PERCENT) {
        matched.push({
          entry,
          score: result.score,
          tailored: result.tailored,
          tier:
            result.score >= MIN_MATCH_PERCENT && !result.softMiss
              ? "best"
              : "related",
          reasons: result.reasons,
        });
      }
    }

    /* ---- 2. search box (searches inside the matched schemes only) ---- */

    const searched = searchTerms.length
      ? matched.filter(({ entry }) =>
          searchTerms.every((term) => entry.searchText.includes(term))
        )
      : matched;

    /* ---- 3. facet counts (over the searched schemes) ---- */

    const facets = {
      category: {},
      level: { Central: 0, State: 0 },
      benefitType: { Cash: 0, "In Kind": 0, Composite: 0 },
      dbt: 0,
    };

    for (const { entry } of searched) {
      for (const name of entry.categoryDisplay) {
        facets.category[name] = (facets.category[name] || 0) + 1;
      }

      facets.level[isCentralScheme(entry.light) ? "Central" : "State"] += 1;

      if (entry.meta.benefitType) facets.benefitType[entry.meta.benefitType] += 1;

      if (entry.meta.dbt) facets.dbt += 1;
    }

    /* ---- 4. sidebar filters ---- */

    const filtered = searched.filter(({ entry }) => {
      if (
        wantCategories.length &&
        !wantCategories.some((name) => entry.categoryNorm.includes(name))
      ) {
        return false;
      }

      if (wantLevels.length) {
        const level = isCentralScheme(entry.light) ? "central" : "state";
        if (!wantLevels.includes(level)) return false;
      }

      if (
        wantBenefits.length &&
        !wantBenefits.includes(String(entry.meta.benefitType || "").toLowerCase())
      ) {
        return false;
      }

      if (wantDbt && !entry.meta.dbt) return false;

      return true;
    });

    /* ---- 5. sort ---- */

    const byName = (a, b) =>
      String(a.entry.light.schemeName || "").localeCompare(
        String(b.entry.light.schemeName || "")
      );

    /* "Best matches" always come before "Also worth checking" */
    const tierRank = (item) => (item.tier === "best" ? 0 : 1);

    filtered.sort(
      sort === "name"
        ? (a, b) => tierRank(a) - tierRank(b) || byName(a, b)
        : (a, b) =>
            tierRank(a) - tierRank(b) ||
            b.score - a.score ||
            b.tailored - a.tailored ||
            (b.entry.light.searchCount || 0) - (a.entry.light.searchCount || 0) ||
            byName(a, b)
    );

    /* ---- 6. pagination (default 10 per page) ---- */

    const total = filtered.length;
    const bestCount = filtered.filter((item) => item.tier === "best").length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const page = Math.min(requestedPage, totalPages);

    const schemes = filtered
      .slice((page - 1) * limit, page * limit)
      .map((item) => ({
        ...item.entry.light,
        matchScore: item.score,
        matchTier: item.tier,
        matchReasons: item.reasons,
      }));

    res.json({
      success: true,
      count: total,
      bestCount,
      page,
      limit,
      totalPages,
      minMatchPercent: MIN_MATCH_PERCENT,
      relatedMinPercent: RELATED_MIN_PERCENT,
      schemes,
      facets,
      message:
        total === 0
          ? searchTerms.length
            ? "No matched scheme contains your search words."
            : "No scheme matches your details."
          : undefined,
    });
  } catch (error) {
    console.error("Error matching schemes:", error);

    res.status(500).json({
      success: false,
      message: "Failed to match schemes",
    });
  }
};

/* =========================================================
   EXPORT
========================================================= */

export {
  getAllSchemes,
  getFacets,
  getSchemeById,
  getSchemeBySlug,
  searchSchemes,
  matchSchemes,
  getPopularSchemes,
  getCategoryCounts,
  getSchemeStats,
  warmSchemeIndex,
  refreshSchemeIndex,
};