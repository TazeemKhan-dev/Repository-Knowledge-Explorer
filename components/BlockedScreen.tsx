type Props = {
  reason: string;
  onRetry: () => void;
  onEnterToken: () => void;
};

export default function BlockedScreen({
  reason,
  onRetry,
  onEnterToken,
}: Props) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="max-w-md text-center space-y-4">
        <h2 className="text-lg font-semibold">Access Blocked</h2>
        <p className="text-sm opacity-70">{reason}</p>

        <div className="flex gap-3 justify-center">
          <button
            onClick={onRetry}
            className="px-4 py-2 rounded bg-blue-600 text-white text-sm"
          >
            Retry Access
          </button>

          <button
            onClick={onEnterToken}
            className="px-4 py-2 rounded border text-sm"
          >
            Enter Token
          </button>
        </div>
      </div>
    </div>
  );
}
