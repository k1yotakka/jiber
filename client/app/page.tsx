import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-lg bg-panel border border-border rounded-2xl p-10 text-center">
        <h1 className="text-4xl font-semibold mb-3">Jiber</h1>

        <p className="text-muted text-base mb-8">
          Secure real-time messenger with channels, groups and posts.
        </p>

        <div className="flex gap-3 justify-center">
          <Link href="/login">
            <button className="px-4 py-2 rounded-md bg-accent hover:bg-indigo-500 transition">
              Login
            </button>
          </Link>

          <Link href="/register">
            <button className="px-4 py-2 rounded-md border border-accent text-accent hover:bg-accent hover:text-white transition">
              Register
            </button>
          </Link>
        </div>

        <div className="mt-8 text-xs text-muted">
          Chats • Channels • Posts • Likes • Roles
        </div>
      </div>
    </main>
  );
}
