import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-4xl font-semibold text-gray-900 mb-2">tnvi-os</h1>
        <p className="text-gray-500 mb-8">Your Business Operating System</p>
        <Link
          href="/login"
          className="bg-violet-600 text-white px-6 py-3 rounded-lg hover:bg-violet-700 transition"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
}