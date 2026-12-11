import { useNavigate, useOutletContext } from "react-router-dom";
import { useFormContext } from "../context/FormContext.jsx";

function SingleChoiceScreen({ field, question, description, options, nextRoute }) {
  const navigate = useNavigate(); const { formData, updateForm } = useFormContext(); const { onResetClick } = useOutletContext();
  const value = formData[field] || "";
  return <div>
    <button type="button" onClick={() => navigate(-1)} className="mb-6 block w-fit text-sm font-bold text-slate-500 hover:text-green-700">← Back</button>
    <span className="text-xs font-extrabold uppercase tracking-widest text-green-700">Your need</span>
    <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">{question}</h2>
    {description && <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>}
    <div className="mt-7 grid gap-3 sm:grid-cols-2">{options.map((option) => <button key={option.value} type="button" onClick={() => updateForm({ [field]: option.value })} className={`choice-btn text-left ${value === option.value ? "selected" : ""}`}><span className="font-bold">{option.label}</span>{option.description && <span className="mt-1 block text-xs font-normal opacity-70">{option.description}</span>}</button>)}</div>
    <div className="mt-9 flex items-center justify-between gap-4"><div className="flex items-center gap-4"><button type="button" onClick={onResetClick} className="text-sm font-semibold text-slate-500 hover:text-red-600">Reset</button><button type="button" onClick={() => navigate(nextRoute)} className="text-sm font-bold text-green-700 hover:underline">Skip</button></div><button type="button" onClick={() => navigate(nextRoute)} className="rounded-full bg-green-700 px-7 py-3 text-sm font-extrabold text-white hover:bg-green-800">Continue →</button></div>
  </div>;
}
export default SingleChoiceScreen;
