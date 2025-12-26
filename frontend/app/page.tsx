// frontend/src/app/page.tsx
export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Simple Header */}
      <header className="bg-white border-b border-gray-200 py-12">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Personal Blog
          </h1>
          <p className="text-lg text-gray-600">
            A place to document what I learn and think
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-12">
        <section>
          <h2 className="text-2xl font-semibold text-gray-800 mb-8">
            Latest Posts
          </h2>

          {/* Placeholder area - will be replaced with real post list later */}
          <div className="bg-white rounded-lg border border-gray-200 p-10 text-center">
            <p className="text-gray-600">
              No posts yet or loading data from backend...
            </p>
            <p className="text-sm text-gray-500 mt-4">
              (Post list from MongoDB will be displayed here soon)
            </p>
          </div>
        </section>
      </main>

      {/* Simple Footer */}
      <footer className="bg-white border-t border-gray-200 py-8 mt-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} - Personal Blog. Keep it simple.
          </p>
        </div>
      </footer>
    </div>
  );
}