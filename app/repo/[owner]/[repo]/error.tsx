"use client";

export default function RepoError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-8">
      <h2 className="text-lg font-semibold">Something went wrong</h2>

      <p className="text-sm text-gray-600 text-center max-w-md">
        Failed to load repository content. This may be due to GitHub API limits
        or a network issue.
      </p>

      <button
        onClick={reset}
        className="rounded-md border px-4 py-2 text-sm hover:bg-gray-100"
      >
        Try again
      </button>
    </div>
  );
}
