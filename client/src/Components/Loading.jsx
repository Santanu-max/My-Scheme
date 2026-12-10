function Loading() {
  return (
    <div className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center bg-[#f6faf7]">
      <div className="text-center">
        <div className="mx-auto mb-6 h-16 w-16 animate-spin rounded-full border-[5px] border-green-100 border-t-green-700" />

        <h2 className="text-2xl font-extrabold text-green-800">
          MyScheme
        </h2>

        <p className="mt-3 text-sm text-slate-600">
          Finding government schemes for you...
        </p>

        <p className="mt-2 text-xs text-slate-400">
          Please wait while we process your answers.
        </p>
      </div>
    </div>
  );
}

export default Loading;
