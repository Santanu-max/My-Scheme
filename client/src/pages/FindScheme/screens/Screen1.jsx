import { useNavigate, useOutletContext } from "react-router-dom";
import { useState } from "react";
import { useFormContext } from "../../../context/FormContext.jsx";

const GENDERS = [
  ["male", "Male"],
  ["female", "Female"],
  ["transgender", "Transgender"],
  ["prefer-not-to-say", "Prefer not to say"],
];

function Screen1() {
  const navigate = useNavigate();
  const { formData, updateForm } = useFormContext();
  const { onResetClick } = useOutletContext();
  const [age, setAge] = useState(formData.age || "");
  const [gender, setGender] = useState(formData.gender || "");

  const next = () => {
    updateForm({ age: age ? Number(age) : null, gender });
    navigate("/find-scheme/screen-2");
  };

  return (
    <div>
      <button type="button" onClick={() => navigate("/")} className="mb-6 block w-fit text-sm font-bold text-slate-500 hover:text-green-700">← Home</button>
      <span className="text-xs font-extrabold uppercase tracking-widest text-green-700">About you</span>
      <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">Let’s start with the basics</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        Answer for the person who will receive the benefit. If you are looking for your child or a parent, enter their age and gender. Both can be skipped.
      </p>

      <label htmlFor="age" className="mt-7 block text-sm font-bold text-slate-800">Age</label>
      <select id="age" value={age} onChange={(e) => setAge(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 sm:w-64">
        <option value="">I prefer not to say</option>
        {Array.from({ length: 100 }, (_, i) => i + 1).map((value) => (
          <option key={value} value={value}>{value} years</option>
        ))}
      </select>

      <label className="mt-7 block text-sm font-bold text-slate-800">Gender</label>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {GENDERS.map(([value, label]) => (
          <button key={value} type="button" onClick={() => setGender(gender === value ? "" : value)} className={`choice-btn ${gender === value ? "selected" : ""}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="mt-9 flex items-center justify-between gap-4">
        <button type="button" onClick={onResetClick} className="text-sm font-semibold text-slate-500 hover:text-red-600">Reset</button>
        <button type="button" onClick={next} className="rounded-full bg-green-700 px-7 py-3 text-sm font-extrabold text-white shadow-lg hover:bg-green-800">Continue →</button>
      </div>
    </div>
  );
}

export default Screen1;
