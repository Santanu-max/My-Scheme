import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import agricultureImg from "../assets/Agriculture.svg";
import bankingImg from "../assets/Banking.svg";
import businessImg from "../assets/Business.svg";
import educationImg from "../assets/Education.svg";
import healthImg from "../assets/Health.svg";
import housingImg from "../assets/Housing.svg";
import safetyImg from "../assets/Public Safety.svg";
import scienceImg from "../assets/Science.svg";
import skillsImg from "../assets/Skills.svg";
import socialWelfareImg from "../assets/Social Welfare.svg";
import womenChildImg from "../assets/Women.svg";
import sportsCultureImg from "../assets/Sports.svg";
import transportImg from "../assets/Transport.svg";
import travelTourismImg from "../assets/Travel.svg";
import utilitySanitationImg from "../assets/Utility.svg";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

/* =========================================================
   EXACTLY 15 CATEGORIES
========================================================= */

const CATEGORIES = [
  { name: "Social welfare & Empowerment", image: socialWelfareImg },
  { name: "Education & Learning", image: educationImg },
  { name: "Agriculture,Rural & Environment", image: agricultureImg },
  { name: "Business & Entrepreneurship", image: businessImg },
  { name: "Women and Child", image: womenChildImg },
  { name: "Skills & Employment", image: skillsImg },
  { name: "Banking,Financial Services and Insurance", image: bankingImg },
  { name: "Health & Wellness", image: healthImg },
  { name: "Sports & Culture", image: sportsCultureImg },
  { name: "Housing & Shelter", image: housingImg },
  { name: "Science, IT & Communications", image: scienceImg },
  { name: "Transport & Infrastructure", image: transportImg },
  { name: "Travel & Tourism", image: travelTourismImg },
  { name: "Utility & Sanitation", image: utilitySanitationImg },
  { name: "Public Safety,Law & Justice", image: safetyImg },
];

/* =========================================================
   NORMALIZE CATEGORY
========================================================= */

const normalizeCategory = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\s*,\s*/g, ",")
    .trim();

/* =========================================================
   CATEGORIES COMPONENT
========================================================= */

function Categories() {
  const navigate = useNavigate();

  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  /* =======================================================
     LOAD CATEGORY COUNTS
  ======================================================= */

  useEffect(() => {
    const controller = new AbortController();

    const fetchCategoryCounts = async () => {
      try {
        setLoading(true);
        setError(false);

        const response = await fetch(`${API_URL}/api/schemes/categories`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        const backendCounts = data?.counts || {};
        const normalizedCounts = {};

        Object.entries(backendCounts).forEach(([category, count]) => {
          normalizedCounts[normalizeCategory(category)] = Number(count) || 0;
        });

        setCounts(normalizedCounts);
      } catch (err) {
        if (err.name === "AbortError") return;

        console.error("Failed to load category counts:", err);
        setError(true);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchCategoryCounts();

    return () => controller.abort();
  }, []);

  /* =======================================================
     CATEGORY CLICK
  ======================================================= */

  const handleCategoryClick = (category) => {
    navigate(`/search?category=${encodeURIComponent(category)}`);
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section id="categories" className="scroll-mt-24 bg-white px-4 py-10 sm:px-10 sm:py-12 md:px-14 lg:px-20 xl:px-28">
      <div className="mx-auto max-w-7xl">
        {/* Heading (narrow, centered, two lines) */}

        <div className="text-center">
          <h2 className="mx-auto max-w-xl text-3xl font-extrabold leading-snug text-slate-950 md:text-4xl">
            Find schemes based
            <br className="hidden sm:block" /> on categories
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-500">
            Explore government schemes by their benefit and service categories.
          </p>
        </div>

        {/* 15 Categories */}

        <div className="mt-8 grid grid-cols-2 gap-x-3 sm:mt-12 sm:gap-x-5 gap-y-8 md:grid-cols-3 md:gap-x-8 lg:grid-cols-5 lg:gap-x-6">
          {CATEGORIES.map(({ name, image }) => {
            const count = counts[normalizeCategory(name)];

            return (
              <div
                key={name}
                className="group flex min-w-0 cursor-pointer flex-col items-center py-2 text-center"
                title={name}
                onClick={() => handleCategoryClick(name)}
              >
                {/* Icon */}

                <div
                  className="
                    relative z-0 inline-block p-4
                    text-2xl leading-none text-sky-500
                    transition ease-in-out

                    after:absolute
                    after:bottom-0
                    after:left-0
                    after:-z-10
                    after:h-2/5
                    after:w-[110%]
                    after:-rotate-12
                    after:rounded-[50%]
                    after:bg-sky-50

                    group-hover:animate-bounce
                  "
                >
                  <img
                    src={image}
                    alt={name}
                    title={name}
                    loading="lazy"
                    className="relative block h-10 w-10"
                  />
                </div>

                {/* Count */}

                <p className="m-0 pb-1.5 pt-3 font-mono text-sm leading-none text-green-800 transition-all ease-in-out group-hover:text-green-600 md:text-base">
                  {loading
                    ? "Loading..."
                    : error
                    ? "Unable to load"
                    : `${(count ?? 0).toLocaleString("en-IN")} Schemes`}
                </p>

                {/* Category Name */}

                <p className="m-0 w-full max-w-[10rem] break-words text-sm sm:text-base font-normal leading-5 text-slate-800 transition-all ease-in-out md:text-lg">
                  {name.replace(/,(?=\S)/g, ", ")}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Categories;