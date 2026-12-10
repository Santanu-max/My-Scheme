import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "https://my-scheme.onrender.com";
const normalizeUrl = (value) => { const url = String(value || "").trim(); if (/^https?:\/\//i.test(url)) return url; if (/^www\./i.test(url)) return `https://${url}`; return null; };

function linkify(text) {
  if (!text) return null;
  const parts = String(text).split(/((?:https?:\/\/|www\.)[^\s<>"]+)/gi);
  return parts.map((part, index) => {
    const clean = part.replace(/[.,;:!?]+$/, "");
    const href = normalizeUrl(clean);
    return href ? <a key={index} href={href} target="_blank" rel="noopener noreferrer" className="break-words font-medium text-green-700 underline decoration-green-200 underline-offset-2 hover:text-green-800">{clean}</a> : <span key={index}>{part}</span>;
  });
}

function formatContent(text) {
  if (!text) return null;
  const value = String(text).trim();
  const items = /step[\s-]\d+/i.test(value)
    ? value.split(/(?=Step[\s-]\d+\s*[:.]?)/i).map((x) => x.trim()).filter(Boolean)
    : value.split(/\n+|(?=\d+\.\s+)/).map((x) => x.trim()).filter(Boolean);
  if (items.length <= 1) return <div className="whitespace-pre-line text-base leading-8 text-[#212b36]">{linkify(value)}</div>;
  return <ol className="list-decimal space-y-3 pl-5 text-base leading-7 text-[#212b36]">{items.map((item, i) => <li key={i}>{linkify(item.replace(/^Step[\s-]\d+\s*[:.]?\s*/i, "").replace(/^\d+\.\s*/, ""))}</li>)}</ol>;
}

function DetailRow({ label, value }) { if (value === null || value === undefined || value === "") return null; return <div className="rounded-2xl bg-slate-50 p-4"><dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</dt><dd className="mt-1 text-sm font-semibold text-[#212b36]">{String(value)}</dd></div>; }

export default function SchemeDetail() {
  const { slug } = useParams(); const [scheme, setScheme] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  useEffect(() => { const controller = new AbortController(); setLoading(true); fetch(`${API_URL}/api/schemes/slug/${encodeURIComponent(slug)}`, { signal: controller.signal }).then((r) => { if (!r.ok) throw new Error(); return r.json(); }).then((data) => setScheme(data.scheme || null)).catch((err) => { if (err.name !== "AbortError") setError("Couldn’t load this scheme."); }).finally(() => { if (!controller.signal.aborted) setLoading(false); }); return () => controller.abort(); }, [slug]);
  const sections = useMemo(() => [{ id: "overview", label: "Overview", text: scheme?.details }, { id: "benefits", label: "Benefits", text: scheme?.benefits }, { id: "eligibility", label: "Eligibility", text: scheme?.eligibility }, { id: "application", label: "How to apply", text: scheme?.application }, { id: "documents", label: "Documents", text: scheme?.documents }].filter((x) => x.text), [scheme]);

  if (loading) return <main className="min-h-screen bg-slate-50 px-4 pb-16 pt-32"><div className="mx-auto max-w-6xl animate-pulse rounded-3xl bg-white p-8"><div className="h-5 w-40 rounded bg-slate-200"/><div className="mt-5 h-10 max-w-3xl rounded bg-slate-200"/><div className="mt-4 h-4 max-w-xl rounded bg-slate-100"/><div className="mt-10 h-52 rounded-2xl bg-slate-100"/></div></main>;
  if (error || !scheme) return <main className="min-h-screen bg-slate-50 px-4 pb-16 pt-32"><div className="mx-auto max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm"><h1 className="text-2xl font-semibold text-[#212b36]">Scheme not found</h1><p className="mt-2 text-sm text-[#5c6b7a]">{error || "The requested scheme is unavailable."}</p><Link to="/search" className="mt-6 inline-flex rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white">Browse schemes</Link></div></main>;

  const categories = scheme.categoryTags?.length ? scheme.categoryTags : [];
  const trust = scheme.urlTrustStatus;
  return <main className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-white px-4 pb-20 pt-24 sm:px-6"><div className="mx-auto max-w-6xl"><Link to="/search" className="mb-5 inline-flex text-sm font-semibold text-[#5c6b7a] hover:text-green-700">← Back to schemes</Link>
    <section className="overflow-hidden rounded-[2rem] border border-slate-100 bg-white shadow-xl shadow-slate-200/50"><div className="bg-gradient-to-br from-green-50 via-white to-emerald-50 p-6 sm:p-9"><div className="flex flex-wrap gap-2">{scheme.state && <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">{scheme.state}</span>}{scheme.hasOnlineApply && <span className="rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-700">Online application</span>}{scheme.applicationType === "OFFLINE" && <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#212b36]">Offline application</span>}{categories.slice(0,4).map((c) => <span key={c} className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#5c6b7a] shadow-sm">{c}</span>)}</div>
      {scheme.ministry && <p className="mt-6 text-sm font-semibold text-green-700">{scheme.ministry}</p>}<h1 className="mt-2 max-w-5xl text-3xl font-semibold text-[#212b36] sm:text-4xl">{scheme.schemeName}</h1>{scheme.department && <p className="mt-2 text-sm text-[#5c6b7a]">{scheme.department}</p>}
      
    </div>
    <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[180px_1fr]"><aside className="hidden lg:block"><nav className="sticky top-24 space-y-1">{sections.map((section) => <a key={section.id} href={`#${section.id}`} className="block rounded-xl px-3 py-2 text-sm font-semibold text-[#5c6b7a] hover:bg-green-50 hover:text-green-700">{section.label}</a>)}<a href="#eligibility-glance" className="block rounded-xl px-3 py-2 text-sm font-semibold text-[#5c6b7a] hover:bg-green-50 hover:text-green-700">Eligibility at a glance</a></nav></aside>
      <div className="min-w-0">{sections.map((section) => <section key={section.id} id={section.id} className="scroll-mt-24 border-b border-slate-100 py-8 first:pt-0"><h2 className="mb-4 text-xl font-semibold text-[#212b36]">{section.label}</h2>{formatContent(section.text)}</section>)}
        <section id="eligibility-glance" className="scroll-mt-24 border-b border-slate-100 py-8"><h2 className="mb-4 text-xl font-semibold text-[#212b36]">Eligibility at a glance</h2><dl className="grid gap-3 sm:grid-cols-2"><DetailRow label="Age from" value={scheme.eligibilityAgeMin != null ? `${scheme.eligibilityAgeMin} years` : null}/><DetailRow label="Age up to" value={scheme.eligibilityAgeMax != null ? `${scheme.eligibilityAgeMax} years` : null}/><DetailRow label="Gender" value={scheme.eligibilityGender}/><DetailRow label="Category" value={scheme.eligibilityCaste}/><DetailRow label="Maximum income" value={scheme.eligibilityIncomeMax != null ? `₹${Number(scheme.eligibilityIncomeMax).toLocaleString("en-IN")}` : null}/><DetailRow label="Residence" value={scheme.eligibilityResidence}/><DetailRow label="Eligible state" value={scheme.eligibilityState}/><DetailRow label="Disability" value={scheme.eligibilityDisability === true ? "Applicable" : null}/><DetailRow label="BPL" value={scheme.eligibilityBpl === true ? "BPL applicants" : null}/></dl></section>
        {trust && <div className="mt-8 rounded-2xl border border-green-100 bg-green-50 p-4 text-xs leading-5 text-green-900"><strong>Source check:</strong> This record includes URL verification metadata ({labelizeTrust(trust)}). Still confirm the latest application requirements on the official portal before submitting.</div>}
        <div className="mt-4 rounded-2xl border border-amber-100 bg-amber-50 p-4 text-xs leading-5 text-amber-900"><strong>Important:</strong> Matching and dataset information are guides. The concerned department or scheme authority makes the final eligibility decision.</div>
      </div></div></section>
  </div></main>;
}

function labelizeTrust(value) { return String(value || "").toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()); }
