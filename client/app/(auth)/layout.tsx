"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth";
import { useEffect } from "react";
import ChatSidebar from "@/components/ChatSidebar";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { token, user, logout, hasHydrated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!hasHydrated) return;
    if (!token) router.replace("/login");
  }, [token, hasHydrated, router]);

  if (!hasHydrated || !token) return null;

  return (
    <div className="flex h-screen bg-zinc-900 text-white">
      {/* SIDEBAR */}
      <aside className="w-[280px] border-r border-zinc-700 flex flex-col p-4">
        <h2 className="text-xl font-bold mb-6">Jiber</h2>

        <nav className="space-y-2 text-sm mb-6">
          <Link className="block hover:text-indigo-400" href="/feed">📰 Feed</Link>
          <Link className="block hover:text-indigo-400" href="/profile">👤 Profile</Link>
          <Link className="block hover:text-indigo-400" href="/new/chat">➕ New Chat</Link>
          <Link className="block hover:text-indigo-400" href="/new/channel">📢 New Channel</Link>
        </nav>

        <div className="flex-1 overflow-y-auto">
          <ChatSidebar />
        </div>

        <div className="pt-4 border-t border-zinc-700">
          <p className="text-sm text-zinc-400 mb-2">@{user?.username}</p>
          <button
            onClick={logout}
            className="text-sm text-red-400 hover:text-red-300"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* CONTENT */}
      <main className="flex-1 overflow-y-auto p-6">
        {children}
      </main>
    </div>
  );
}
