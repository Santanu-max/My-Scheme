import { useNavigate, useOutletContext } from "react-router-dom";
import { useState } from "react";
import { useFormContext } from "../../../context/FormContext.jsx";

const STATES = ["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Delhi","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Andaman and Nicobar Islands","Chandigarh","Jammu and Kashmir","Ladakh","Lakshadweep","Puducherry","Dadra & Nagar Haveli and Daman & Diu"];

function Screen2() {
  const navigate = useNavigate(); const { formData, updateForm } = useFormContext(); const { onResetClick } = useOutletContext();
  const [state, setState] = useState(formData.state || ""); const [area, setArea] = useState(formData.area || "");
  const next = () => { updateForm({ state, area }); navigate("/find-scheme/screen-3"); };
  return <div>
    <button type="button" onClick={() => navigate(-1)} className="mb-6 block w-fit text-sm font-bold text-slate-500 hover:text-green-700">← Back</button>
    <span className="text-xs font-extrabold uppercase tracking-widest text-green-700">Location</span>
    <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">Where do you live?</h2>
    <p className="mt-2 text-sm leading-6 text-slate-600">The dataset contains state/UT and Central schemes. Location is optional, but it improves ranking.</p>
    <label htmlFor="state" className="mt-7 block text-sm font-bold text-slate-800">State / Union Territory</label>
    <select id="state" value={state} onChange={(e) => setState(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"><option value="">Select later / skip</option>{STATES.map((item) => <option key={item}>{item}</option>)}</select>
    <label className="mt-7 block text-sm font-bold text-slate-800">Area type <span className="font-normal text-slate-400">(optional)</span></label>
    <div className="mt-3 grid gap-3 sm:grid-cols-2">{[["urban","Urban"],["rural","Rural"]].map(([value,label]) => <button key={value} type="button" onClick={() => setArea(value)} className={`choice-btn ${area === value ? "selected" : ""}`}>{label}</button>)}</div>
    <div className="mt-9 flex items-center justify-between gap-4"><button type="button" onClick={onResetClick} className="text-sm font-semibold text-slate-500 hover:text-red-600">Reset</button><button type="button" onClick={next} className="rounded-full bg-green-700 px-7 py-3 text-sm font-extrabold text-white hover:bg-green-800">Continue →</button></div>
  </div>;
}
export default Screen2;
