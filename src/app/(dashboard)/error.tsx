"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto mt-16 max-w-md rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
      <h2 className="text-sm font-semibold text-rose-800">
        Couldn&apos;t load data from Stripe
      </h2>
      <p className="mt-2 text-sm text-rose-700">
        {error.message ||
          "Check that your STRIPE_SECRET_KEY is valid and has read access."}
      </p>
      <button
        onClick={reset}
        className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
      >
        Try again
      </button>
    </div>
  );
}
