import { Fragment, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useFormContext } from "../../../context/FormContext.jsx";
import SchemeCard from "../../../Components/SchemeCard";
import { describeAnswers } from "../WizardParts.jsx";
import Loading from "../../../Components/Loading.jsx";

const API_URL = import.meta.env.VITE_API_URL || "https://my-scheme.onrender.com";
const PAGE_SIZE = 10;

/* myScheme-style colours (approximate) */
const GREEN = "#0b7a3e";
const INDIGO = "#24348a";
const PURPLE = "#4b49d6";
const INK = "#212b36";
const MUTED = "#5c6b7a";

const FILTER_GROUPS = [
  {
    key: "category",
    label: "Scheme Category",
    options: [
      "Agriculture, Rural & Environment",
      "Banking, Financial Services and Insurance",
      "Business & Entrepreneurship",
      "Education & Learning",
      "Health & Wellness",
      "Housing & Shelter",
      "Public Safety, Law & Justice",
      "Science, IT & Communications",
      "Skills & Employment",
      "Social welfare & Empowerment",
      "Sports & Culture",
      "Transport & Infrastructure",
      "Travel & Tourism",
      "Utility & Sanitation",
      "Women and Child",
    ],
  },
  { key: "level", label: "Level", options: ["Central", "State"] },
  {
    key: "benefitType",
    label: "Benefit Type",
    options: ["Cash", "In Kind", "Composite"],
  },
];

const FILTER_KEYS = [...FILTER_GROUPS.map((g) => g.key), "dbt"];

/* ---------------------------------------------------------*
*&#xA0;  ICONS*
*--------------------------------------------------------- */

function SearchIcon({ className = "h-5 w-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m21 21-4.35-4.35m1.85-5.4a7.25 7.25 0 1 1-14.5 0 7.25 7.25 0 0 1 14.5 0Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path d="M12 11v5M12 8h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25Zm17.71-10.21a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83Z" />
    </svg>
  );
}

/* ---------------------------------------------------------*
*&#xA0;  SEARCH BAR*
*--------------------------------------------------------- */

function SearchBar({ value, onChange, onSubmit }) {
  return (
    <div className="mb-5">
      <form onSubmit={onSubmit} className="flex overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Search within your matched schemes"
          aria-label="Search schemes"
          className="h-12 min-w-0 flex-1 px-4 text-base outline-none placeholder:text-slate-500"
          style={{ color: INK }}
        />
        <button
          type="submit"
          aria-label="Search"
          className="flex w-14 items-center justify-center text-white hover:opacity-90"
          style={{ backgroundColor: GREEN }}
        >
          <SearchIcon />
        </button>
      </form>

      <p className="mt-2 flex items-center gap-2 px-1 text-sm" style={{ color: MUTED }}>
        <InfoIcon />
        For an exact match, put the words in quotes. For example: "Scheme Name".
      </p>
    </div>
  );
}

/* ---------------------------------------------------------*
*&#xA0;  FILTER SIDEBAR*
*--------------------------------------------------------- */

function FilterSidebar({ filters, facets, onToggle, onReset, hasActive }) {
  const [open, setOpen] = useState({});

  return (
    <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm lg:sticky lg:top-24">
      <div className="flex items-center justify-between border-b-2 border-slate-200 pb-4">
        <h2 className="text-xl font-semibold" style={{ color: INDIGO }}>
          Filter By
        </h2>
        <button
          type="button"
          onClick={onReset}
          disabled={!hasActive}
          className="text-base font-medium disabled:cursor-default"
          style={{ color: hasActive ? GREEN : "#9db8a6" }}
        >
          Reset Filters
        </button>
      </div>

      <div className="mt-2">
        {FILTER_GROUPS.map((group) => {
          const selected = filters[group.key];
          const isOpen = open[group.key] ?? selected.length > 0;

          return (
            <div key={group.key}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen((cur) => ({ ...cur, [group.key]: !isOpen }))}
                className="flex w-full items-center justify-between py-3.5 text-left text-lg font-medium"
                style={{ color: INK }}
              >
                <span>
                  {group.label}
                  {selected.length > 0 && (
                    <span className="ml-2 text-sm font-semibold" style={{ color: GREEN }}>
                      ({selected.length})
                    </span>
                  )}
                </span>
                <span className="text-2xl font-light leading-none" style={{ color: GREEN }}>
                  {isOpen ? "−" : "+"}
                </span>
              </button>

              {isOpen && (
                <div className="max-h-72 space-y-1 overflow-y-auto pb-3">
                  {group.options.map((option) => {
                    const count = facets?.[group.key]?.[option];
                    return (
                      <label
                        key={option}
                        className="flex cursor-pointer items-center gap-3 rounded-md px-1 py-1.5 text-base hover:bg-slate-50"
                        style={{ color: INK }}
                      >
                        <input
                          type="checkbox"
                          checked={selected.includes(option)}
                          onChange={() => onToggle(group.key, option)}
                          className="h-4 w-4 shrink-0"
                          style={{ accentColor: GREEN }}
                        />
                        <span className="flex-1">{option}</span>
                        {typeof count === "number" && (
                          <span className="text-sm" style={{ color: MUTED }}>
                            {count}
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        <label
          className="flex cursor-pointer items-center gap-3 py-3.5 text-lg font-medium"
          style={{ color: INK }}
        >
          <input
            type="checkbox"
            checked={filters.dbt}
            onChange={() => onToggle("dbt", "yes")}
            className="h-5 w-5 shrink-0 rounded"
            style={{ accentColor: GREEN }}
          />
          <span className="flex-1">DBT Scheme</span>
          {typeof facets?.dbt === "number" && (
            <span className="text-base font-normal" style={{ color: MUTED }}>
              {facets.dbt}
            </span>
          )}
        </label>
      </div>
    </aside>
  );
}

/* ---------------------------------------------------------*
*&#xA0;  RESULTS*
*--------------------------------------------------------- */

export default function Results() {
  const context = useFormContext();
  const formData = context?.formData || {};
  const answerChips = useMemo(() => describeAnswers(formData), [formData]);
  const resetForm = context?.resetForm || (() => {});

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Math.max(1, Math.floor(Number(searchParams.get("page")) || 1));
  const sort = searchParams.get("sort") || "relevance";
  const q = (searchParams.get("q") || "").trim();

  const filters = useMemo(
    () => ({
      category: searchParams.getAll("category"),
      level: searchParams.getAll("level"),
      benefitType: searchParams.getAll("benefitType"),
      dbt: searchParams.get("dbt") === "yes",
    }),
    [searchParams]
  );
  const filterKey = JSON.stringify(filters);
  const hasActive =
    filters.dbt ||
    filters.category.length > 0 ||
    filters.level.length > 0 ||
    filters.benefitType.length > 0;

  const [schemes, setSchemes] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [facets, setFacets] = useState(null);
  const [bestCount, setBestCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [searchInput, setSearchInput] = useState(q);
  const [showFilters, setShowFilters] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  const goToPage = (nextPage, replace = false) => {
    const params = new URLSearchParams(searchParams);
    if (nextPage <= 1) params.delete("page");
    else params.set("page", String(nextPage));
    setSearchParams(params, { replace });
  };

  useEffect(() => {
    const controller = new AbortController();

    async function loadResults() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/api/schemes/match`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...formData,
            filters: {
              category: filters.category,
              level: filters.level,
              benefitType: filters.benefitType,
              dbt: filters.dbt,
            },
            sort,
            page,
            limit: PAGE_SIZE,
            q,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data.schemes)) {
          throw new Error("Invalid scheme results returned by the server");
        }

        // `count` must be the total matching schemes BEFORE skip/limit.
        const resultCount = Number(data.count);
        const safeTotal = Number.isFinite(resultCount) && resultCount >= 0
          ? resultCount
          : data.schemes.length;
        const calculatedTotalPages = Math.max(1, Math.ceil(safeTotal / PAGE_SIZE));
        setSchemes(data.schemes);
        setFacets(data.facets || null);
        setBestCount(Number(data.bestCount) || 0);
        setTotal(safeTotal);
        setTotalPages(calculatedTotalPages);
        // Filters can reduce the result count, making the current page invalid.
        if (page > calculatedTotalPages) {
          goToPage(calculatedTotalPages, true);
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Failed to load scheme matches:", err);
          setError("We couldn't calculate matches right now. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setHasLoaded(true);
        }
      }
    }

    loadResults();
    return () => controller.abort();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData, page, filterKey, sort, q, retryCount]);

  const startOver = () => {
    resetForm();
    navigate("/find-scheme");
  };

  const submitSearch = (event) => {
    event.preventDefault();
    const text = searchInput.trim();
    const params = new URLSearchParams(searchParams);
    if (text) params.set("q", text);
    else params.delete("q");
    params.delete("page");
    setSearchParams(params);
  };

  const clearSearch = () => {
    setSearchInput("");
    const params = new URLSearchParams(searchParams);
    params.delete("q");
    params.delete("page");
    setSearchParams(params);
  };

  /* Any filter/sort change returns to page 1 */
  const toggleFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    const current = params.getAll(key);
    params.delete(key);

    const next = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];

    next.forEach((item) => params.append(key, item));
    params.delete("page");
    setSearchParams(params);
  };

  const resetFilters = () => {
    const params = new URLSearchParams(searchParams);
    FILTER_KEYS.forEach((key) => params.delete(key));
    params.delete("page");
    setSearchParams(params);
  };

  const changeSort = (value) => {
    const params = new URLSearchParams(searchParams);
    if (value === "relevance") params.delete("sort");
    else params.set("sort", value);
    params.delete("page");
    setSearchParams(params);
  };

  const saveProfile = () => {
    try {
      localStorage.setItem("savedSchemeProfile", JSON.stringify(formData));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error("Could not save profile:", err);
    }
  };

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    const pages = [1];

    if (start > 2) pages.push("left-dots");
    for (let index = start; index <= end; index++) pages.push(index);
    if (end < totalPages - 1) pages.push("right-dots");

    pages.push(totalPages);
    return pages;
  }, [page, totalPages]);

  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    goToPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ----------------------------- BODY ----------------------------- */

  // Show the full-screen loader while the first wizard-results request runs.
  // Later filter, search, and pagination requests keep the existing skeletons.
  if (loading && !hasLoaded) {
    return <Loading />;
  }

  let body;

  if (loading) {
    body = (
      <div className="space-y-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="h-52 animate-pulse rounded-2xl bg-white shadow-sm" />
        ))}
      </div>
    );
  } else if (error) {
    body = (
      <div className="rounded-2xl bg-white px-6 py-12 text-center shadow-sm">
        <h2 className="text-xl font-semibold" style={{ color: INK }}>
          Something went wrong
        </h2>
        <p className="mt-2 text-base" style={{ color: MUTED }}>{error}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="rounded-lg px-6 py-3 text-sm font-semibold text-white"
            style={{ backgroundColor: GREEN }}
          >
            Try again
          </button>
          <button
            type="button"
            onClick={startOver}
            className="rounded-lg border border-slate-200 px-6 py-3 text-sm font-semibold hover:bg-slate-50"
            style={{ color: INK }}
          >
            Start over
          </button>
        </div>
      </div>
    );
  } else if (!schemes.length) {
    body = (
      <div className="rounded-2xl bg-white px-6 py-12 text-center shadow-sm">
        <h2 className="text-xl font-semibold" style={{ color: INK }}>
          {q ? "No schemes match your search" : "No strong matches yet"}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-base leading-7" style={{ color: MUTED }}>
          {q
            ? `None of your matched schemes contain "${q}". Try different words or clear the search.`
            : "Try removing a filter, adjusting your answers, or browse the complete scheme search."}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          {q && (
            <button
              type="button"
              onClick={clearSearch}
              className="rounded-lg border border-slate-200 px-6 py-3 text-sm font-semibold hover:bg-slate-50"
              style={{ color: INK }}
            >
              Clear search
            </button>
          )}
          {hasActive && (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg border border-slate-200 px-6 py-3 text-sm font-semibold hover:bg-slate-50"
              style={{ color: INK }}
            >
              Reset filters
            </button>
          )}
          <button
            type="button"
            onClick={startOver}
            className="rounded-lg px-6 py-3 text-sm font-semibold text-white"
            style={{ backgroundColor: GREEN }}
          >
            Adjust answers
          </button>
          <Link
            to="/search"
            className="rounded-lg border border-slate-200 px-6 py-3 text-sm font-semibold hover:bg-slate-50"
            style={{ color: INK }}
          >
            Browse schemes
          </Link>
        </div>
      </div>
    );
  } else {
    body = (
      <>
        <div className="space-y-5">
          {schemes.map((scheme, index) => {
            const tier = scheme.matchTier === "related" ? "related" : "best";
            const startsTier = index === 0 || schemes[index - 1].matchTier !== scheme.matchTier;

            return (
              <Fragment key={scheme._id || scheme.slug || `${scheme.schemeName}-${index}`}>
                {startsTier && (
                  <div className={index === 0 ? "" : "pt-6"}>
                    <h2 className="text-2xl font-semibold" style={{ color: INK }}>
                      {tier === "best" ? "Best matches" : "Also worth checking"}
                    </h2>
                    <p className="mt-1 text-base leading-7" style={{ color: MUTED }}>
                      {tier === "best"
                        ? "These schemes closely fit the answers you gave."
                        : bestCount === 0
                        ? "No scheme fits every answer exactly, but these may still suit you. Read the eligibility before applying."
                        : "These fit most of your answers. Some details may differ, so read the eligibility before applying."}
                    </p>
                  </div>
                )}

                <SchemeCard
                  scheme={scheme}
                />
              </Fragment>
            );
          })}
        </div>

        {totalPages > 1 && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => changePage(page - 1)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              ← Previous
            </button>

            {pageNumbers.map((number) =>
              typeof number !== "number" ? (
                <span key={number} className="px-1 text-slate-400" aria-hidden="true">
                  …
                </span>
              ) : (
                <button
                  key={number}
                  type="button"
                  aria-current={number === page ? "page" : undefined}
                  onClick={() => changePage(number)}
                  className={`h-9 min-w-9 rounded-lg px-3 text-sm font-bold ${
                    number === page
                      ? "text-white"
                      : "border border-slate-300 bg-white text-slate-700 hover:bg-green-50"
                  }`}
                  style={number === page ? { backgroundColor: GREEN } : undefined}
                >
                  {number}
                </button>
              )
            )}

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => changePage(page + 1)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        )}
      </>
    );
  }

  /* ----------------------------- LAYOUT ----------------------------- */

  return (
    <div className="results-font w-full">
      <div className="grid gap-7 lg:grid-cols-[minmax(280px,24%)_minmax(0,1fr)]">
        {/* Sidebar */}
        <div>
          <button
            type="button"
            onClick={() => setShowFilters((value) => !value)}
            className="mb-4 flex w-full items-center justify-between rounded-xl bg-white px-4 py-3 text-base font-semibold shadow-sm lg:hidden"
            style={{ color: INDIGO }}
          >
            <span>Filter By</span>
            <span>{showFilters ? "−" : "+"}</span>
          </button>

          <div className={`${showFilters ? "block" : "hidden"} lg:block`}>
            <FilterSidebar
              filters={filters}
              facets={facets}
              onToggle={toggleFilter}
              onReset={resetFilters}
              hasActive={hasActive}
            />
          </div>
        </div>

        {/* Main column */}
        <section className="min-w-0">
          <SearchBar value={searchInput} onChange={setSearchInput} onSubmit={submitSearch} />

          {q && (
            <p className="-mt-2 mb-4 px-1 text-sm" style={{ color: MUTED }}>
              Searching your matched schemes for{" "}
              <strong style={{ color: INK }}>“{q}”</strong>
              <button
                type="button"
                onClick={clearSearch}
                className="ml-3 font-semibold"
                style={{ color: GREEN }}
              >
                Clear search
              </button>
            </p>
          )}

          <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-1">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <p className="text-xl" style={{ color: "#6b7a99" }}>
                We found{" "}
                <span className="font-semibold" style={{ color: INDIGO }}>
                  {loading ? "…" : total.toLocaleString("en-IN")}
                </span>{" "}
                schemes based on your preferences
              </p>

              <button
                type="button"
                onClick={startOver}
                className="flex items-center gap-1 text-base font-semibold"
                style={{ color: GREEN }}
              >
                <PencilIcon /> Edit
              </button>

              <button
                type="button"
                onClick={saveProfile}
                className="text-lg font-medium"
                style={{ color: PURPLE }}
              >
                {saved ? "Saved ✓" : "Save Profile"}
              </button>
            </div>

            <label className="flex items-center gap-2 text-lg" style={{ color: MUTED }}>
              Sort :
              <select
                value={sort}
                onChange={(event) => changeSort(event.target.value)}
                className="cursor-pointer bg-transparent pr-1 font-medium outline-none"
                style={{ color: INK }}
              >
                <option value="relevance">Relevance</option>
                <option value="name">Name (A–Z)</option>
              </select>
            </label>
          </div>

          {answerChips.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2 px-1">
              <span className="text-sm" style={{ color: MUTED }}>
                Based on:
              </span>
              {answerChips.map((chip, index) => (
                <span
                  key={`${chip}-${index}`}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-medium"
                  style={{ color: INK }}
                >
                  {chip}
                </span>
              ))}
            </div>
          )}

          {!loading && !error && total > 0 && (
            <p className="mb-4 px-1 text-sm" style={{ color: MUTED }}>
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total.toLocaleString("en-IN")} schemes
              {totalPages > 1 ? ` · Page ${page} of ${totalPages}` : ""}
            </p>
          )}

          {body}

          <div className="mt-8 rounded-2xl border border-amber-100 bg-amber-50 p-4 text-xs leading-5 text-amber-900">
            <strong>Important:</strong> This is a relevance ranking, not an
            eligibility certificate. Always read the full eligibility and
            confirm current requirements with the concerned government
            department.
          </div>
        </section>
      </div>
    </div>
  );
}
