import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

/* =========================================================
   FOOTER LINKS (all of these are real routes in the app)
========================================================= */

const EXPLORE_LINKS = [
  { label: "Home", to: "/" },
  { label: "Search Schemes", to: "/search" },
  { label: "Find a Scheme", to: "/find-scheme" },
  { label: "Sign in", to: "/signin" },
];

// Names match the category names used on the home page and in the database.
const POPULAR_CATEGORIES = [
  "Education & Learning",
  "Health & Wellness",
  "Agriculture,Rural & Environment",
  "Skills & Employment",
  "Women and Child",
  "Business & Entrepreneurship",
  "Housing & Shelter",
  "Social welfare & Empowerment",
];

const LEVEL_LINKS = [
  {
    label: "Central Government",
    to: `/search?level=${encodeURIComponent("Central")}`,
  },
  {
    label: "State / UT Governments",
    to: `/search?level=${encodeURIComponent("State / UT")}`,
  },
];

const scrollToTop = () => window.scrollTo({ top: 0, behavior: "auto" });

/* =========================================================
   SMALL PIECES
========================================================= */

function FooterLink({ to, children }) {
  return (
    <Link
      to={to}
      onClick={scrollToTop}
      className="group inline-flex items-center gap-1.5 text-sm text-slate-300 transition-colors hover:text-white"
    >
      <span className="h-px w-0 bg-orange-400 transition-all duration-200 group-hover:w-3" />
      {children}
    </Link>
  );
}

function ColumnTitle({ children }) {
  return (
    <h5 className="mb-4 text-xs font-extrabold uppercase tracking-[0.18em] text-orange-300">
      {children}
    </h5>
  );
}

/* =========================================================
   FOOTER
========================================================= */

function Footer() {
  return (
    <footer className="relative hidden overflow-hidden md:block bg-[#1b2440] text-slate-100">
      {/* Tricolour strip */}
      <div className="flex h-1.5 w-full">
        <span className="flex-1 bg-[#FF9933]" />
        <span className="flex-1 bg-white" />
        <span className="flex-1 bg-[#138808]" />
      </div>

      {/* Soft glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-indigo-400/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-sky-400/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-4">
            <Link to="/" onClick={scrollToTop} className="inline-flex items-center gap-2.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white p-1">
                <img src={logo} alt="yourScheme logo" className="h-full w-full object-contain" />
              </span>
              <span className="text-2xl font-extrabold tracking-tight">
                <span className="text-orange-400">your</span>
                <span className="text-green-400">Scheme</span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-6 text-slate-300">
              One place to discover Central and State/UT government schemes.
              Search the full list, or answer a few questions and see the
              schemes that fit your situation.
            </p>

            <Link
              to="/find-scheme"
              onClick={scrollToTop}
              className="group mt-6 inline-flex items-center gap-3 rounded-full bg-white py-2.5 pl-5 pr-2.5 text-sm font-extrabold text-green-800 shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-green-50"
            >
              Find schemes made for you
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-700 text-white transition-transform duration-200 group-hover:translate-x-0.5">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M5 12h14m-6-6 6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </Link>
          </div>

          {/* Explore + Level */}
          <div className="lg:col-span-2">
            <ColumnTitle>Explore</ColumnTitle>
            <ul className="space-y-3">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.label}>
                  <FooterLink to={link.to}>{link.label}</FooterLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-6">
            <ColumnTitle>Popular categories</ColumnTitle>
            <ul className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
              {POPULAR_CATEGORIES.map((name) => (
                <li key={name}>
                  <FooterLink to={`/search?category=${encodeURIComponent(name)}`}>
                    {name.replace(/,(?=\S)/g, ", ")}
                  </FooterLink>
                </li>
              ))}
            </ul>

            <Link
              to="/"
              onClick={() => {
                // Jump back to the categories grid on the home page
                setTimeout(() => {
                  document
                    .getElementById("categories")
                    ?.scrollIntoView({ behavior: "smooth" });
                }, 50);
              }}
              className="mt-5 inline-flex text-sm font-bold text-green-300 transition-colors hover:text-white"
            >
              View all 15 categories →
            </Link>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-sm text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} yourScheme. All rights reserved.</p>

          <p className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-[#FF9933]" />
            <span className="inline-block h-2 w-2 rounded-full bg-white" />
            <span className="inline-block h-2 w-2 rounded-full bg-[#138808]" />
            <span className="ml-1">Made in India</span>
          </p>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-white hover:text-slate-900"
          >
            Back to top
            <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;