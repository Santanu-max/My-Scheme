import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

/* =========================================================
   ICONS
========================================================= */

function CompassIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path
        d="m15.5 8.5-2 5-5 2 2-5 5-2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12h14m-6-6 6 6-6 6"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* =========================================================
   SEARCH SECTION
========================================================= */

function SearchSection() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    total: 0,
    central: 0,
    stateUT: 0,
  });

  const [loading, setLoading] = useState(true);

  /* =======================================================
     LOAD REAL DATABASE STATS
  ======================================================= */

  useEffect(() => {
    const controller = new AbortController();

    const loadStats = async () => {
      try {
        const response = await fetch(`${API_URL}/api/schemes/stats`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        if (data?.success && data?.stats) {
          setStats({
            total: Number(data.stats.total) || 0,
            central: Number(data.stats.central) || 0,
            stateUT: Number(data.stats.stateUT) || 0,
          });
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Failed to load scheme stats:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadStats();

    return () => controller.abort();
  }, []);

  /* =======================================================
     FORMAT NUMBER
  ======================================================= */

  const formatNumber = (value) => Number(value || 0).toLocaleString("en-IN");

  /* =======================================================
     STATS
     Each box opens the search page with its own filter, so the
     number on the box is the number you see on the next page.
  ======================================================= */

  const STATS = [
    {
      count: stats.total,
      label: "Total Schemes",
      to: "/search?relevance=all",
      bg: "bg-[#d3f8e1]",
    },
    {
      count: stats.central,
      label: "Central Schemes",
      to: `/search?level=${encodeURIComponent("Central")}`,
      bg: "bg-[#e2faeb]",
    },
    {
      count: stats.stateUT,
      label: "State / UT Schemes",
      to: `/search?level=${encodeURIComponent("State / UT")}`,
      bg: "bg-[#f0fdf5]",
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className="bg-white px-4 pb-8 pt-8 sm:px-6 sm:pb-12 sm:pt-16 lg:pt-28 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-green-700">
            Government Scheme Discovery
          </p>

          <h2 className="mt-2 text-3xl font-black text-slate-950 sm:text-4xl">
            Find Government Schemes
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Tell us a little about yourself and we will show the schemes that
            fit your situation.
          </p>

          {/* Call to action: opens the Find Scheme page */}

          <button
            type="button"
            onClick={() => navigate("/find-scheme")}
            className="group relative mx-auto mt-7 flex w-full max-w-5xl items-center gap-4 overflow-hidden rounded-2xl bg-green-700 px-5 py-5 text-left text-white shadow-lg shadow-green-900/20 transition duration-200 hover:-translate-y-0.5 hover:bg-green-800 hover:shadow-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-green-300 sm:gap-5 sm:px-7 sm:py-6"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15 text-white sm:h-14 sm:w-14">
              <CompassIcon />
            </span>

            <span className="min-w-0 flex-1">
              <span className="block text-base font-extrabold sm:text-xl">
                Find schemes made for you
              </span>

              <span className="mt-1 block text-xs leading-5 text-green-50/90 sm:text-sm">
                Answer a few quick questions and see schemes you may be
                eligible for
              </span>
            </span>

            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-green-700 transition duration-200 group-hover:translate-x-1 sm:h-12 sm:w-12">
              <ArrowIcon />
            </span>
          </button>
        </div>

        {/* =================================================
            REAL DATABASE STATS (each box filters the search page)
        ================================================= */}

        <div className="mx-auto mt-8 w-full sm:mt-16 lg:mt-24 lg:w-4/5 xl:w-3/5">
          <div className="grid grid-cols-1 items-stretch justify-center gap-3 sm:grid-cols-3 sm:gap-4 md:gap-8">
            {STATS.map(({ count, label, to, bg }) => (
              <button
                key={label}
                type="button"
                onClick={() => navigate(to)}
                className={`group flex min-h-[96px] flex-1 cursor-pointer flex-col items-center justify-center rounded-xl p-4 shadow transition-all duration-300 hover:shadow-md sm:min-h-[130px] ${bg}`}
              >
                <span className="mb-2 text-3xl font-semibold text-gray-900 md:text-4xl xl:text-5xl">
                  {loading ? "..." : `${formatNumber(count)}+`}
                </span>

                <span className="flex flex-row items-center">
                  <span className="text-center text-sm text-gray-700 transition-all duration-300 group-hover:text-green-800">
                    {label}
                  </span>
                  <svg
                    stroke="currentColor"
                    fill="currentColor"
                    strokeWidth="0"
                    viewBox="0 0 16 16"
                    className="ml-1.5 mt-px text-sm text-gray-700 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-green-800"
                    height="1em"
                    width="1em"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8z"
                    />
                  </svg>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default SearchSection;