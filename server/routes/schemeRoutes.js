import express from "express";

import {
  getAllSchemes,
  getFacets,
  getSchemeById,
  getSchemeBySlug,
  searchSchemes,
  matchSchemes,
  getPopularSchemes,
  getCategoryCounts,
  getSchemeStats,
} from "../controllers/schemeController.js";

const router =
  express.Router();

/* =========================================================
   IMPORTANT:
   Specific routes MUST come before /:id
========================================================= */

/*
 * Home statistics
 */
router.get(
  "/stats",
  getSchemeStats
);

/*
 * Category counts
 */
router.get(
  "/categories",
  getCategoryCounts
);

/*
 * Search filters
 */
router.get(
  "/facets",
  getFacets
);

/*
 * Search + pagination
 */
router.get(
  "/search",
  searchSchemes
);

/*
 * Popular schemes
 */
router.get(
  "/popular",
  getPopularSchemes
);

/*
 * Scheme recommendation
 */
router.post(
  "/match",
  matchSchemes
);

/*
 * Get scheme by slug
 */
router.get(
  "/slug/:slug",
  getSchemeBySlug
);

/*
 * Get all schemes
 */
router.get(
  "/",
  getAllSchemes
);

/*
 * Get scheme by MongoDB ID
 *
 * KEEP THIS LAST.
 */
router.get(
  "/:id",
  getSchemeById
);

export default router;