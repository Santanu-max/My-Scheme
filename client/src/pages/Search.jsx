import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import SchemeCard from "../Components/SchemeCard";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const PAGE_SIZE = 10;

/* =========================================================
   FILTER DEFINITIONS
========================================================= */

const FILTERS = [
  {
    key: "level",
    label: "Scheme Level",
    type: "select",
    options: ["Central", "State / UT"],
  },
  {
    key: "gender",
    label: "Gender",
    type: "select",
    options: ["Male", "Female", "Transgender"],
  },
  {
    key: "age",
    label: "Age",
    type: "select",
    options: ["Below 18", "18 - 25", "26 - 40", "41 - 60", "Above 60"],
  },
  {
    key: "caste",
    label: "Caste",
    type: "select",
    options: ["SC", "ST", "OBC", "General"],
  },
  {
    key: "residence",
    label: "Residence",
    type: "select",
    options: [
      "Andhra Pradesh",
      "Assam",
      "Bihar",
      "Delhi",
      "Gujarat",
      "Haryana",
      "Jharkhand",
      "Karnataka",
      "Kerala",
      "Madhya Pradesh",
      "Maharashtra",
      "Odisha",
      "Punjab",
      "Rajasthan",
      "Tamil Nadu",
      "Telangana",
      "Uttar Pradesh",
      "Uttarakhand",
      "West Bengal",
    ],
  },
  {
    key: "category",
    label: "Benefit Type",
    type: "select",
    options: [
      "Education",
      "Health",
      "Agriculture",
      "Business",
      "Employment",
      "Finance",
      "Housing",
      "Insurance",
      "Social Welfare",
      "Skill Development",
    ],
  },
  {
    key: "maritalStatus",
    label: "Marital Status",
    type: "select",
    options: ["Single", "Married", "Widow", "Divorced"],
  },
  {
    key: "disability",
    label: "Disability",
    type: "select",
    options: ["Yes", "No"],
  },
  {
    key: "employment",
    label: "Employment Status",
    type: "select",
    options: ["Employed", "Unemployed", "Self Employed", "Student"],
  },
  {
    key: "occupation",
    label: "Occupation",
    type: "select",
    options: [
      "Farmer",
      "Student",
      "Entrepreneur",
      "Worker",
      "Artist",
      "Teacher",
    ],
  },
  { key: "minority", label: "Minority", type: "checkbox" },
  { key: "differentlyAbled", label: "Differently Abled", type: "checkbox" },
  { key: "dbt", label: "DBT Scheme", type: "checkbox" },
];

const FILTER_KEYS = FILTERS.map((filter) => filter.key);

const CHECKBOX_KEYS = FILTERS.filter(
  (filter) => filter.type === "checkbox"
).map((filter) => filter.key);

/* URL keeps the readable label; the API receives a number. */

const AGE_TO_NUMBER = {
  "Below 18": "17",
  "18 - 25": "21",
  "26 - 40": "30",
  "41 - 60": "50",
  "Above 60": "65",
};

/* =========================================================
   SEARCH ICON
========================================================= */

function SearchIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m21 21-4.35-4.35m1.85-5.4a7.25 7.25 0 1 1-14.5 0 7.25 7.25 0 0 1 14.5 0Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* =========================================================
   CHEVRON ICON
========================================================= */

function Chevron({ open }) {
  return (
    <svg
      className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.94l3.71-3.71a.75.75 0 1 1 1.06 1.06l-4.24 4.24a.75.75 0 0 1-1.06 0L5.21 8.27a.75.75 0 0 1 .02-1.06Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/* =========================================================
   SEARCH PAGE
========================================================= */

function Search() {
  const [searchParams, setSearchParams] = useSearchParams();

  /* =======================================================
     URL VALUES (single source of truth)
  ======================================================= */

  const query = searchParams.get("q") || "";

  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  // Derived directly from the URL: no extra state, no double fetch.
  const filters = useMemo(() => {
    const next = {};

    FILTER_KEYS.forEach((key) => {
      const value = searchParams.get(key);
      if (value) next[key] = value;
    });

    return next;
  }, [searchParams]);

  /* =======================================================
     RELEVANCE (Popular / All)
     - Popular: the most popular schemes from /api/schemes/popular.
       This is the default when nothing is searched or filtered.
     - All: the normal search with filters and pages.
     Searching or filtering always shows All.
  ======================================================= */

  const relevanceParam = searchParams.get("relevance");

  const hasSearchOrFilters = Boolean(query) || Object.keys(filters).length > 0;

  const mode = relevanceParam === "all" || hasSearchOrFilters ? "all" : "popular";

  /* =======================================================
     STATE
  ======================================================= */

  const [input, setInput] = useState(query);

  const [openFilters, setOpenFilters] = useState({});

  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  /* =======================================================
     KEEP INPUT IN SYNC WITH URL QUERY
     (back/forward navigation, clear, etc.)
  ======================================================= */

  useEffect(() => {
    setInput(query);
  }, [query]);

  /* =======================================================
     LOAD SEARCH RESULTS
  ======================================================= */

  useEffect(() => {
    const controller = new AbortController();

    const loadSchemes = async () => {
      setLoading(true);
      setError("");

      try {
        /* Popular view: top schemes by views, no filters or pages */

        if (mode === "popular") {
          const response = await fetch(`${API_URL}/api/schemes/popular`, {
            signal: controller.signal,
          });

          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }

          const data = await response.json();
          const list = Array.isArray(data?.schemes) ? data.schemes : [];

          setResults(list);
          setTotal(list.length);
          setTotalPages(1);
          return;
        }

        const params = new URLSearchParams();

        /* Search */

        if (query.trim()) {
          params.set("q", query.trim());
        }

        /* Filters */

        Object.entries(filters).forEach(([key, value]) => {
          if (!value) return;

          if (key === "age") {
            const age = AGE_TO_NUMBER[value];
            if (age) params.set("age", age);
          } else if (key === "disability") {
            params.set("disability", value.toLowerCase());
          } else if (CHECKBOX_KEYS.includes(key)) {
            params.set(key, "yes");
          } else {
            params.set(key, value);
          }
        });

        /* Pagination */

        params.set("page", String(page));
        params.set("limit", String(PAGE_SIZE));

        const response = await fetch(
          `${API_URL}/api/schemes/search?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        setResults(Array.isArray(data?.schemes) ? data.schemes : []);
        setTotal(Number(data?.count) || 0);
        setTotalPages(Math.max(1, Number(data?.totalPages) || 1));
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Search error:", err);

          setError(
            "Couldn't fetch schemes. Check that the backend is running."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadSchemes();

    return () => controller.abort();
  }, [query, filters, page, mode]);

  /* =======================================================
     ACTIVE FILTER COUNT
  ======================================================= */

  const activeFilterCount = useMemo(
    () => Object.values(filters).filter(Boolean).length,
    [filters]
  );

  /* =======================================================
     PARAM BUILDER
     Uses the committed `query` (not the half-typed input)
     unless overridden. `page` is never copied, so any
     search/filter change starts from page 1.
  ======================================================= */

  const buildParams = (overrides = {}) => {
    const merged = {
      q: query,
      ...filters,
      relevance: relevanceParam === "all" ? "all" : "",
      ...overrides,
    };
    const params = new URLSearchParams();

    Object.entries(merged).forEach(([key, value]) => {
      const clean = String(value || "").trim();
      if (clean) params.set(key, clean);
    });

    return params;
  };

  /* =======================================================
     UPDATE FILTER
  ======================================================= */

  const update = (key, value) => {
    setSearchParams(buildParams({ [key]: value }));
  };

  /* =======================================================
     SEARCH SUBMIT
  ======================================================= */

  const submit = (event) => {
    event.preventDefault();
    setSearchParams(buildParams({ q: input }));
  };

  /* =======================================================
     CLEAR FILTERS (keeps the search text)
  ======================================================= */

  const clearFilters = () => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (relevanceParam === "all") params.set("relevance", "all");
    setSearchParams(params);
  };

  /* =======================================================
     CHANGE RELEVANCE
     Popular = clean default view (clears search and filters).
  ======================================================= */

  const changeRelevance = (value) => {
    if (value === "popular") {
      setSearchParams(new URLSearchParams());
      return;
    }

    const params = new URLSearchParams(searchParams);
    params.set("relevance", "all");
    params.delete("page");
    setSearchParams(params);
  };

  /* =======================================================
     CHANGE PAGE
  ======================================================= */

  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) {
      return;
    }

    const params = new URLSearchParams(searchParams);

    if (nextPage === 1) {
      params.delete("page");
    } else {
      params.set("page", String(nextPage));
    }

    setSearchParams(params);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  /* =======================================================
     PAGINATION NUMBERS
  ======================================================= */

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    const pages = [1];

    if (start > 2) pages.push("left-dots");
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages - 1) pages.push("right-dots");

    pages.push(totalPages);
    return pages;
  }, [page, totalPages]);

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <main className="min-h-screen bg-[#f6faf7] px-4 pb-16 pt-[100px] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* =================================================
            HEADER
        ================================================= */}

        <div className="rounded-3xl bg-white p-4 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-green-700">
            Scheme Search
          </p>

          <h1 className="mt-1 text-2xl font-semibold sm:text-3xl text-[#212b36]">
            Search Government Schemes
          </h1>

          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#5c6b7a]">
            Search government schemes by scheme name, benefits, category,
            state, ministry or beneficiary type.
          </p>

          {/* Search */}

          <form onSubmit={submit} className="mt-6 flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 sm:flex-1">
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Search scheme name, benefit, ministry or keyword..."
                className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-4 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
              />
            </div>

            <button
              type="submit"
              className="h-12 rounded-xl bg-green-700 px-6 text-sm font-semibold text-white hover:bg-green-800"
            >
              Search
            </button>
          </form>
        </div>

        {/* =================================================
            MOBILE FILTER BUTTON
        ================================================= */}

        <div className="mt-5 lg:hidden">
          <button
            type="button"
            onClick={() => setShowFilters((value) => !value)}
            className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#212b36] shadow-sm"
          >
            <span>Filters</span>

            {activeFilterCount > 0 && (
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">
                {activeFilterCount}
              </span>
            )}

            <span>{showFilters ? "⌃" : "⌄"}</span>
          </button>
        </div>

        {/* =================================================
            MAIN CONTENT
        ================================================= */}

        <div className="mt-5 grid grid-cols-1 gap-5 lg:mt-7 lg:gap-7 lg:grid-cols-[290px_minmax(0,1fr)]">
          {/* =================================================
              FILTER SIDEBAR
          ================================================= */}

          <aside
            className={`${
              showFilters ? "block" : "hidden"
            } h-fit rounded-2xl border border-slate-200 bg-white shadow-sm lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto`}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-[#212b36]">
                  Filters
                </h2>

                <p className="text-xs text-[#5c6b7a]">
                  Refine your scheme search
                </p>
              </div>

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold text-green-700"
                >
                  Clear all
                </button>
              )}
            </div>

            <div className="divide-y divide-slate-100">
              {FILTERS.map((filter) => {
                /* A filter that has a value stays open unless closed by hand. */
                const open =
                  openFilters[filter.key] !== undefined
                    ? openFilters[filter.key]
                    : Boolean(filters[filter.key]);

                if (filter.type === "checkbox") {
                  return (
                    <label
                      key={filter.key}
                      htmlFor={`filter-${filter.key}`}
                      className="flex cursor-pointer items-center gap-3 px-5 py-4 text-sm font-semibold text-[#212b36] hover:bg-green-50/40"
                    >
                      <input
                        id={`filter-${filter.key}`}
                        type="checkbox"
                        checked={Boolean(filters[filter.key])}
                        onChange={(event) =>
                          update(filter.key, event.target.checked ? "yes" : "")
                        }
                        className="h-4 w-4 accent-green-700"
                      />

                      <span>{filter.label}</span>
                    </label>
                  );
                }

                return (
                  <div key={filter.key}>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() =>
                        setOpenFilters((current) => ({
                          ...current,
                          [filter.key]: !open,
                        }))
                      }
                      className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-[#212b36] hover:bg-green-50/40"
                    >
                      <span>
                        {filter.label}

                        {filters[filter.key] && (
                          <span className="ml-2 inline-flex h-2 w-2 rounded-full bg-green-600 align-middle" />
                        )}
                      </span>

                      <Chevron open={open} />
                    </button>

                    {open && (
                      <div className="px-5 pb-4">
                        <select
                          id={`filter-${filter.key}`}
                          aria-label={filter.label}
                          value={filters[filter.key] || ""}
                          onChange={(event) =>
                            update(filter.key, event.target.value)
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
                        >
                          <option value="">All</option>

                          {filter.options.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>

          {/* =================================================
              RESULTS
          ================================================= */}

          <section className="min-w-0">
            {/* Result header */}

            <div className="mb-5 flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 pb-4">
              <div>
                <p className="text-sm font-medium text-[#5c6b7a]">
                  {mode === "popular" ? "Top " : "Showing "}
                  <span className="font-semibold text-[#212b36]">
                    {loading ? "..." : total.toLocaleString("en-IN")}
                  </span>{" "}
                  {mode === "popular" ? "popular schemes" : "schemes"}
                </p>

                {query && (
                  <p className="mt-1 text-sm text-[#5c6b7a]">
                    Search:{" "}
                    <strong className="text-[#212b36]">“{query}”</strong>
                  </p>
                )}

                {filters.category && (
                  <p className="mt-1 text-sm text-[#5c6b7a]">
                    Category:{" "}
                    <strong className="text-green-700">
                      {filters.category}
                    </strong>
                  </p>
                )}
              </div>

              <div className="flex flex-col items-end gap-1">
                <label className="flex items-center gap-2 text-base text-[#5c6b7a]">
                  Relevance :
                  <select
                    value={mode}
                    onChange={(event) => changeRelevance(event.target.value)}
                    className="cursor-pointer bg-transparent pr-1 font-medium text-[#212b36] outline-none"
                  >
                    <option value="popular">Popular</option>
                    <option value="all">All</option>
                  </select>
                </label>

                {!loading && totalPages > 1 && (
                  <span className="text-xs font-medium text-[#5c6b7a]">
                    Page {page} of {totalPages}
                  </span>
                )}
              </div>
            </div>

            {/* Loading */}

            {loading && (
              <div className="space-y-4">
                {Array.from({ length: PAGE_SIZE }).map((_, index) => (
                  <div
                    key={index}
                    className="h-44 animate-pulse rounded-2xl bg-white"
                  />
                ))}
              </div>
            )}

            {/* Error */}

            {!loading && error && (
              <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            {/* No result */}

            {!loading && !error && results.length === 0 && (
              <div className="rounded-2xl bg-white px-6 py-14 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-700">
                  <SearchIcon />
                </div>

                <h2 className="mt-4 text-xl font-semibold text-[#212b36]">
                  No schemes found
                </h2>

                <p className="mt-2 text-sm text-[#5c6b7a]">
                  Try a broader keyword or clear one of the filters.
                </p>

                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}

            {/* Results */}

            {!loading && !error && results.length > 0 && (
              <>
                <div className="space-y-5">
                  {results.map((scheme, index) => (
                    <SchemeCard
                      key={scheme._id || scheme.slug}
                      scheme={scheme}
                    />
                  ))}
                </div>

                {/* =================================================
                    PAGINATION
                ================================================= */}

                {totalPages > 1 && (
                  <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                    {/* Previous */}

                    <button
                      type="button"
                      disabled={page === 1}
                      aria-label="Previous page"
                      onClick={() => changePage(page - 1)}
                      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#212b36] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      ←<span className="hidden sm:inline"> Previous</span>
                    </button>

                    {/* Numbers */}

                    {pageNumbers.map((number) => {
                      if (typeof number !== "number") {
                        return (
                          <span key={number} className="px-1 text-slate-400">
                            …
                          </span>
                        );
                      }

                      return (
                        <button
                          key={number}
                          type="button"
                          onClick={() => changePage(number)}
                          className={`h-9 min-w-9 rounded-lg px-3 text-sm font-semibold ${
                            number === page
                              ? "bg-green-700 text-white"
                              : "border border-slate-300 bg-white text-[#212b36] hover:bg-green-50"
                          }`}
                        >
                          {number}
                        </button>
                      );
                    })}

                    {/* Next */}

                    <button
                      type="button"
                      disabled={page === totalPages}
                      aria-label="Next page"
                      onClick={() => changePage(page + 1)}
                      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#212b36] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <span className="hidden sm:inline">Next </span>→
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default Search;