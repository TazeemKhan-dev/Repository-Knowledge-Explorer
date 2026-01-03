export default function SidebarSkeleton() {
  return (
    <aside className="w-72 shrink-0 border-r bg-white flex flex-col animate-pulse">
      {/* Header */}
      <div className="px-2 pb-3 pt-2">
        <div className="h-6 w-32 rounded bg-gray-200" />
      </div>

      {/* Fake folders */}
      <div className="flex-1 space-y-4 px-2 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-40 rounded bg-gray-200" />
            <div className="ml-4 space-y-1">
              <div className="h-3 w-36 rounded bg-gray-100" />
              <div className="h-3 w-28 rounded bg-gray-100" />
              <div className="h-3 w-32 rounded bg-gray-100" />
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
