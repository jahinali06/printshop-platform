// Suspense fallback for the product page while its route params resolve
// (required by cacheComponents, since the page reads params at request time).
export default function ProductLoading() {
  return (
    <main className="flex-1">
      <div className="container mx-auto max-w-7xl px-6 py-12">
        <div className="grid md:grid-cols-2 gap-12 animate-pulse">
          <div className="space-y-4">
            <div className="aspect-square bg-gray-200 rounded-xl" />
            <div className="grid grid-cols-3 gap-4">
              <div className="aspect-square bg-gray-200 rounded-lg" />
              <div className="aspect-square bg-gray-200 rounded-lg" />
              <div className="aspect-square bg-gray-200 rounded-lg" />
            </div>
          </div>
          <div className="space-y-4">
            <div className="h-6 w-32 bg-gray-200 rounded" />
            <div className="h-10 w-3/4 bg-gray-200 rounded" />
            <div className="h-24 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    </main>
  );
}
