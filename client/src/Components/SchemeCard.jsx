import { Link } from "react-router-dom";

/* Shared by the Search page and the Find-Scheme Results page,
   so a scheme looks and behaves the same everywhere. */

const INK = "#212b36";
const MUTED = "#5c6b7a";

function SchemeCard({ scheme }) {
  const categories = (
    Array.isArray(scheme.categoryTags) && scheme.categoryTags.length
      ? scheme.categoryTags
      : String(scheme.schemeCategory || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
  ).slice(0, 3);

  const schemePath = scheme.slug ? `/schemes/${scheme.slug}` : "/search";

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-green-300 hover:shadow-lg sm:p-6">
      <div>
        <div className="min-w-0">
          {/* Header: name + ministry, Online/Offline in the corner */}
          <div className="flex flex-col-reverse items-start gap-2 sm:flex-row sm:justify-between sm:gap-3">
            <div className="min-w-0">
              <Link
                to={schemePath}
                className="block break-words text-lg font-medium leading-7 sm:text-2xl sm:leading-8 hover:text-green-700"
                style={{ color: INK }}
              >
                {scheme.schemeName || "Untitled scheme"}
              </Link>

              {scheme.ministry && (
                <p className="mt-2 text-sm sm:text-lg" style={{ color: MUTED }}>
                  {scheme.ministry}
                </p>
              )}
            </div>

            {scheme.applicationType && (
              <span
                className="shrink-0 rounded-full bg-slate-50 px-3 py-1 text-sm font-medium"
                style={{ color: MUTED }}
              >
                {scheme.applicationType}
              </span>
            )}
          </div>

          {/* One-liner */}
          {scheme.shortDescription && (
            <p
              className="mt-3 line-clamp-3 text-sm leading-6 sm:line-clamp-2 sm:text-base sm:leading-7"
              style={{ color: INK }}
            >
              {scheme.shortDescription}
            </p>
          )}

          {/* Tags: categories, state, online apply */}
          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((item) => (
              <span
                key={item}
                className="rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-700"
              >
                {item}
              </span>
            ))}

            {scheme.state && (
              <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                {scheme.state}
              </span>
            )}

            {scheme.hasOnlineApply && (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
                Online apply
              </span>
            )}
          </div>

          {/* Bottom */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <Link
              to={schemePath}
              className="text-sm font-medium hover:text-green-700"
              style={{ color: MUTED }}
            >
              View eligibility & benefits →
            </Link>

          </div>
        </div>
      </div>
    </article>
  );
}

export default SchemeCard;