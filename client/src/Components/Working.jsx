const STEPS = [
  {
    title: "Enter Details",
    description: (
      <>Start by entering your <strong>basic details!</strong></>
    ),
    icon: (
      <svg width="56" height="56" viewBox="0 0 64 64" fill="none">
        <rect x="12" y="8" width="36" height="44" rx="3" stroke="#146c43" strokeWidth="2.5" />
        <line x1="20" y1="22" x2="40" y2="22" stroke="#146c43" strokeWidth="2" strokeLinecap="round" />
        <line x1="20" y1="30" x2="40" y2="30" stroke="#146c43" strokeWidth="2" strokeLinecap="round" />
        <line x1="20" y1="38" x2="32" y2="38" stroke="#146c43" strokeWidth="2" strokeLinecap="round" />
        <circle cx="17" cy="22" r="2" fill="#146c43" />
        <circle cx="17" cy="30" r="2" fill="#146c43" />
        <circle cx="17" cy="38" r="2" fill="#146c43" />
      </svg>
    ),
  },
  {
    title: "Search",
    description: (
      <>Our search engine will <strong>find the relevant schemes</strong>!</>
    ),
    icon: (
      <svg width="56" height="56" viewBox="0 0 64 64" fill="none">
        <rect x="10" y="8" width="32" height="40" rx="3" stroke="#146c43" strokeWidth="2.5" />
        <line x1="18" y1="20" x2="34" y2="20" stroke="#146c43" strokeWidth="2" strokeLinecap="round" />
        <line x1="18" y1="28" x2="34" y2="28" stroke="#146c43" strokeWidth="2" strokeLinecap="round" />
        <line x1="18" y1="36" x2="26" y2="36" stroke="#146c43" strokeWidth="2" strokeLinecap="round" />
        <circle cx="44" cy="42" r="10" stroke="#146c43" strokeWidth="2.5" />
        <line x1="51" y1="49" x2="57" y2="55" stroke="#146c43" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Select & Apply",
    description: (
      <><strong>Select and apply</strong> for the best suited scheme</>
    ),
    icon: (
      <svg width="56" height="56" viewBox="0 0 64 64" fill="none">
        <path
          d="M32 14 C32 14 20 26 20 36 C20 42.6 25.4 48 32 48 C38.6 48 44 42.6 44 36 C44 26 32 14 32 14Z"
          stroke="#146c43"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M28 34 L31 37 L37 31" stroke="#146c43" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

function DoubleChevron() {
  return (
    <div className="flex items-center text-gray-300 shrink-0 rotate-90 md:rotate-0">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="-ml-3.5">
        <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function Working() {
  return (
    <section className="relative overflow-hidden px-4 py-10 sm:px-6 sm:py-16 bg-gradient-to-b from-white via-white to-brand-50">
      <h2 className="text-center text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 mb-12 leading-tight">
        Easy steps to apply
        <br />
        for Government Schemes
      </h2>

      <div className="flex flex-col md:flex-row items-center justify-center gap-2 max-w-4xl mx-auto">
        {STEPS.map((step, index) => (
          <div key={step.title} className="flex flex-col md:flex-row items-center">
            <div
              className="bg-white rounded-xl shadow-md hover:shadow-xl hover:-translate-y-1
                         transition-all duration-300 flex flex-col items-center text-center gap-3
                         w-[260px] md:w-[190px] lg:w-[240px] py-7 px-5 lg:py-9 lg:px-7 my-2"
            >
              <div className="h-[60px] flex items-center justify-center">{step.icon}</div>
              <h3 className="text-lg font-semibold text-brand-700">{step.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{step.description}</p>
            </div>

            {index < STEPS.length - 1 && (
              <div className="px-1">
                <DoubleChevron />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export default Working;
