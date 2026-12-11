import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Find a Scheme", to: "/find-scheme" },
];

function SearchIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m21 21-4.35-4.35m1.85-5.4a7.25 7.25 0 1 1-14.5 0 7.25 7.25 0 0 1 14.5 0Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the phone/tablet menu after moving to another page.
  useEffect(() => setMenuOpen(false), [location.pathname]);

  // The search page has its own search bar, so hide the header one there.
  const isSearchPage =
    location.pathname === "/search" || location.pathname.startsWith("/search/");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);

    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Transparent at the top of every page, solid once the user scrolls.
  const solidHeader = scrolled || menuOpen;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 border-b transition-all duration-300 ${
        solidHeader
          ? "border-gray-100 bg-white/95 text-gray-900 shadow-sm backdrop-blur"
          : "border-transparent bg-transparent text-gray-900"
      }`}
    >
      <div className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-6 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <img src={logo} alt="yourScheme logo" className="h-10 w-10 object-contain" />
          <span
            className="bg-gradient-to-r from-orange-500 via-green-600 to-green-700 bg-clip-text text-xl font-extrabold tracking-tight text-transparent"
            style={{ WebkitTextStroke: "0.25px rgba(0,0,0,0.2)" }}
          >
            yourScheme
          </span>
        </Link>

        {/* Search bar: navigation only, opens the Search page */}
        {isSearchPage ? (
          <div className="hidden flex-1 md:block" />
        ) : (
        <button
          type="button"
          onClick={() => navigate("/search")}
          aria-label="Go to search page"
          className={`group hidden min-w-0 max-w-md flex-1 items-center gap-3 rounded-full border px-4 py-2.5 text-left text-sm shadow-sm transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-green-300 md:flex border-gray-200 bg-white/90 text-gray-600 hover:border-green-500 hover:bg-white hover:shadow-md`}
        >
          <span className="text-green-700">
            <SearchIcon />
          </span>
          <span className="min-w-0 flex-1 truncate font-medium">
            Search government schemes...
          </span>
        </button>
        )}

        <nav className="flex shrink-0 items-center gap-2 sm:gap-3">
          <ul className="hidden items-center gap-6 text-sm font-semibold lg:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  to={link.to}
                  className="text-gray-700 transition-colors hover:text-brand-700"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Mobile: compact search icon button */}
          {!isSearchPage && (
          <button
            type="button"
            onClick={() => navigate("/search")}
            aria-label="Go to search page"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white/90 text-green-700 transition-colors hover:bg-gray-100 md:hidden"
          >
            <SearchIcon size={20} />
          </button>
          )}

          {/* Phones and tablets: menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white/90 text-xl text-gray-700 lg:hidden"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </nav>
      </div>

      {menuOpen && (
        <ul className="border-t border-gray-100 bg-white px-4 py-2 shadow-md lg:hidden">
          {[...NAV_LINKS, { label: "Sign in", to: "/signin" }].map((link) => (
            <li key={link.label}>
              <Link
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-3 text-sm font-semibold text-gray-700 hover:bg-green-50"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}

export default Header;