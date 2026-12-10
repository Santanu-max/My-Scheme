
import { Link, useNavigate } from "react-router-dom";

function NotFound() {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen bg-[#f6faf7] flex items-center justify-center px-4 py-16">
      <div className="max-w-xl w-full text-center">

        <div className="text-[110px] sm:text-[150px] font-black text-green-700 leading-none">
          404
        </div>

        <div className="mt-5">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Page Not Found
          </h1>

          <p className="mt-4 text-slate-600 leading-7">
            Oops! The page you're looking for doesn't exist,
            may have been moved, or is temporarily unavailable.
          </p>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
          <Link
            to="/"
            className="rounded-full bg-green-700 px-7 py-3 font-bold text-white hover:bg-green-800 transition"
          >
            Go to Homepage
          </Link>

          <button
            onClick={() => navigate(-1)}
            className="rounded-full border border-green-700 px-7 py-3 font-bold text-green-700 hover:bg-green-50 transition"
          >
            Go Back
          </button>
        </div>

        <p className="mt-10 text-sm text-slate-400">
          MyScheme – Find Government Schemes
        </p>

      </div>
    </main>
  );
}

export default NotFound;
