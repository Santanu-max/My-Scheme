import { Link } from "react-router-dom";

export default function ComingSoon() {
  return <main className="min-h-screen bg-[#f6faf7] px-4 pb-16 pt-32"><div className="mx-auto max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm"><span className="inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">Account</span><h1 className="mt-4 text-2xl font-black text-slate-900">Sign in is not enabled yet</h1><p className="mt-2 text-sm leading-6 text-slate-600">The current project is focused on scheme discovery and personalised matching. You can continue without an account.</p><Link to="/find-scheme" className="mt-6 inline-flex rounded-full bg-green-700 px-6 py-3 text-sm font-bold text-white hover:bg-green-800">Find a scheme →</Link></div></main>;
}
