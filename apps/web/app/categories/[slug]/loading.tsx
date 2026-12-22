export default function Loading() {
  return (
    <main className="flex-1 bg-white">
      <section className="bg-light-bg px-6 py-10">
        <div className="container mx-auto max-w-7xl animate-pulse">
          <div className="mb-4 h-4 w-48 rounded bg-gray-200" />
          <div className="h-10 w-80 rounded bg-gray-200" />
          <div className="mt-4 h-5 w-96 max-w-full rounded bg-gray-200" />
        </div>
      </section>
      <div className="container mx-auto grid max-w-7xl animate-pulse grid-cols-2 gap-6 px-6 py-12 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="aspect-square rounded-2xl bg-gray-100" />
        ))}
      </div>
    </main>
  );
}
