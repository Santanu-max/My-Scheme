import { useNavigate, useOutletContext } from "react-router-dom";

/* =========================================================
   Shared pieces for the Find-Scheme wizard screens
========================================================= */

export const asArray = (value) =>
  Array.isArray(value) ? value : value ? [value] : [];

export const YES_NO = [
  ["yes", "Yes"],
  ["no", "No"],
  ["unknown", "Not sure"],
];

export function StepHeader({ eyebrow, title, description, backTo }) {
  const navigate = useNavigate();

  return (
    <>
      <button
        type="button"
        onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
        className="mb-6 block w-fit text-sm font-bold text-slate-500 hover:text-green-700"
      >
        ← Back
      </button>
      <span className="text-xs font-extrabold uppercase tracking-widest text-green-700">
        {eyebrow}
      </span>
      <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
      )}
    </>
  );
}

export function Question({ children, hint, first = false }) {
  return (
    <div className={first ? "mt-7" : "mt-8"}>
      <label className="block text-sm font-bold text-slate-800">
        {children}
        {hint && <span className="ml-1 font-normal text-slate-400">{hint}</span>}
      </label>
    </div>
  );
}

/* One answer. Click the selected answer again to clear it. */
export function SingleGrid({ options, value, onChange, cols = "sm:grid-cols-2" }) {
  return (
    <div className={`mt-3 grid gap-3 ${cols}`}>
      {options.map(([key, label, description]) => (
        <button
          key={key}
          type="button"
          onClick={() => onChange(value === key ? "" : key)}
          className={`choice-btn text-left ${value === key ? "selected" : ""}`}
        >
          <span>
            <span className="block">{label}</span>
            {description && (
              <span className="mt-0.5 block text-xs font-normal opacity-70">
                {description}
              </span>
            )}
          </span>
        </button>
      ))}
    </div>
  );
}

/* Several answers, up to `max` */
export function MultiGrid({ options, values, onChange, max = 3, cols = "sm:grid-cols-2" }) {
  const selected = asArray(values);
  const full = selected.length >= max;

  const toggle = (key) => {
    if (selected.includes(key)) {
      onChange(selected.filter((item) => item !== key));
    } else if (!full) {
      onChange([...selected, key]);
    }
  };

  return (
    <>
      <div className={`mt-3 grid gap-3 ${cols}`}>
        {options.map(([key, label]) => {
          const on = selected.includes(key);

          return (
            <button
              key={key}
              type="button"
              onClick={() => toggle(key)}
              disabled={!on && full}
              className={`choice-btn text-left ${on ? "selected" : ""} ${
                !on && full ? "opacity-40" : ""
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-slate-400">
        {selected.length} of {max} selected
        {full ? " · tap a selected one to remove it" : ""}
      </p>
    </>
  );
}

export function StepFooter({ onContinue, continueLabel = "Continue →", disabled = false }) {
  const { onResetClick } = useOutletContext();

  return (
    <div className="mt-9 flex items-center justify-between gap-4">
      <button
        type="button"
        onClick={onResetClick}
        className="text-sm font-semibold text-slate-500 hover:text-red-600"
      >
        Reset
      </button>
      <button
        type="button"
        onClick={onContinue}
        disabled={disabled}
        className="rounded-full bg-green-700 px-7 py-3 text-sm font-extrabold text-white shadow-lg hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {continueLabel}
      </button>
    </div>
  );
}

/* =========================================================
   LABELS (also used by the answers summary on the Results page)
========================================================= */

export const CATEGORIES = [
  ["Agriculture,Rural & Environment", "Agriculture, Rural & Environment"],
  ["Banking,Financial Services and Insurance", "Banking, Financial Services & Insurance"],
  ["Business & Entrepreneurship", "Business & Entrepreneurship"],
  ["Education & Learning", "Education & Learning"],
  ["Health & Wellness", "Health & Wellness"],
  ["Housing & Shelter", "Housing & Shelter"],
  ["Public Safety,Law & Justice", "Public Safety, Law & Justice"],
  ["Science, IT & Communications", "Science, IT & Communications"],
  ["Skills & Employment", "Skills & Employment"],
  ["Social welfare & Empowerment", "Social Welfare & Empowerment"],
  ["Sports & Culture", "Sports & Culture"],
  ["Transport & Infrastructure", "Transport & Infrastructure"],
  ["Travel & Tourism", "Travel & Tourism"],
  ["Utility & Sanitation", "Utility & Sanitation"],
  ["Women and Child", "Women & Child"],
];

export const NEEDS = [
  ["scholarship", "Scholarship / fellowship"],
  ["loan", "Loan / credit"],
  ["subsidy", "Subsidy"],
  ["pension", "Pension"],
  ["insurance", "Insurance"],
  ["marriage", "Marriage assistance"],
  ["housing", "Housing"],
  ["training", "Training / skills"],
  ["health", "Health / treatment"],
  ["maternity", "Maternity / newborn"],
  ["equipment", "Equipment / tools / kits"],
  ["farm", "Farming (seeds, irrigation, livestock)"],
  ["business", "Start or run a business"],
];

export const APPLYING_AS = [
  ["individual", "Individual", "For myself"],
  ["family", "Family", "For my household"],
  ["business", "Business / industry", "Shop, firm, MSME, company"],
  ["group", "Group", "Self Help Group, Joint Liability Group"],
  ["organisation", "Organisation", "NGO, trust, society, institution"],
];

export const CASTE = [
  ["sc", "Scheduled Caste (SC)"],
  ["st", "Scheduled Tribe (ST)"],
  ["obc", "Other Backward Class (OBC)"],
  ["general", "General"],
  ["ews", "General – Economically Weaker Section (EWS)"],
];

export const MARITAL = [
  ["unmarried", "Unmarried"],
  ["married", "Married"],
  ["widowed", "Widowed"],
  ["divorced", "Divorced / separated / deserted"],
];

export const OCCUPATIONS = [
  ["farmer", "Farmer"],
  ["fisherman", "Fisherman / fisherwoman"],
  ["worker", "Worker / labourer / artisan"],
  ["entrepreneur", "Business owner / self-employed"],
  ["unemployed", "Unemployed / job seeker"],
  ["artist", "Artist"],
  ["sportsperson", "Sportsperson"],
  ["teacher", "Teacher"],
  ["exserviceman", "Ex-serviceman"],
  ["employee", "Government / private employee"],
  ["homemaker", "Homemaker"],
  ["retired", "Retired"],
];

export const EDUCATION = [
  ["school-1-8", "Class 1–8"],
  ["school-9-12", "Class 9–12"],
  ["iti-diploma", "ITI / diploma"],
  ["graduate", "College (graduate)"],
  ["postgraduate", "Postgraduate / research"],
];

export const INCOME_OPTIONS = [
  ["0-100000", "Up to ₹1 lakh"],
  ["100001-200000", "₹1–2 lakh"],
  ["200001-250000", "₹2–2.5 lakh"],
  ["250001-300000", "₹2.5–3 lakh"],
  ["300001-600000", "₹3–6 lakh"],
  ["600001-800000", "₹6–8 lakh"],
  ["800001+", "Above ₹8 lakh"],
  ["unknown", "I’m not sure"],
];

const LEGACY_INCOME = {
  "100001-250000": "₹1–2.5 lakh",
  "250001-500000": "₹2.5–5 lakh",
  "500001-1000000": "₹5–10 lakh",
  "1000001+": "Above ₹10 lakh",
};

const labelOf = (list, key) => list.find(([k]) => k === key)?.[1] || key;

/* Number of real answers (not blank, not "not sure") */
export function countAnswers(data = {}) {
  const yn = (v) => v === "yes" || v === "no";

  return [
    Boolean(data.age),
    Boolean(data.gender) && data.gender !== "prefer-not-to-say",
    Boolean(data.state),
    Boolean(data.area),
    asArray(data.category).length > 0,
    asArray(data.needs).length > 0,
    Boolean(data.applyingAs || data.beneficiaryType),
    yn(data.student),
    yn(data.disability),
    yn(data.bpl),
    Boolean(data.incomeRange) && data.incomeRange !== "unknown",
    Boolean(data.caste),
    yn(data.minority),
    Boolean(data.maritalStatus),
    asArray(data.occupations).length > 0,
    Boolean(data.educationLevel) && data.student === "yes",
  ].filter(Boolean).length;
}

/* Short readable chips for the Results page */
export function describeAnswers(data = {}) {
  const chips = [];

  if (data.age) chips.push(`Age ${data.age}`);
  if (data.gender && data.gender !== "prefer-not-to-say")
    chips.push(data.gender.charAt(0).toUpperCase() + data.gender.slice(1));
  if (data.state) chips.push(data.state);
  if (data.area) chips.push(data.area === "rural" ? "Rural" : "Urban");

  asArray(data.category).forEach((c) => chips.push(labelOf(CATEGORIES, c)));
  asArray(data.needs).forEach((n) => chips.push(labelOf(NEEDS, n)));

  if (data.applyingAs) chips.push(`Applying as ${labelOf(APPLYING_AS, data.applyingAs).toLowerCase()}`);
  if (data.caste) chips.push(labelOf(CASTE, data.caste));
  if (data.minority === "yes") chips.push("Minority community");
  if (data.maritalStatus) chips.push(labelOf(MARITAL, data.maritalStatus));
  asArray(data.occupations).forEach((o) => chips.push(labelOf(OCCUPATIONS, o)));

  if (data.student === "yes") {
    chips.push("Student");
    if (data.educationLevel) chips.push(labelOf(EDUCATION, data.educationLevel));
  }
  if (data.disability === "yes") chips.push("Disability support");
  if (data.bpl === "yes") chips.push("BPL");

  if (data.incomeRange && data.incomeRange !== "unknown") {
    chips.push(
      `Income ${LEGACY_INCOME[data.incomeRange] || labelOf(INCOME_OPTIONS, data.incomeRange)}`
    );
  }

  return chips;
}
