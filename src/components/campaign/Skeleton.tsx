export default function Skeleton() {
  return (
    <div className="container mx-auto px-4 py-10 space-y-6">
      {[...Array(2)].map((_, i) => (
        <div
          key={i}
          className="rounded-2xl overflow-hidden border border-gray-100"
        >
          <div className="h-40 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-pulse" />

          <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, j) => (
              <div
                key={j}
                className="h-52 rounded-xl bg-gray-100 animate-pulse"
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}