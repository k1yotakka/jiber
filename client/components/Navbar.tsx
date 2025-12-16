"use client";

import Link from "next/link";
import { useAuthStore } from "@/lib/store/auth";

export default function Navbar() {
  const { token, user, logout } = useAuthStore();

  return (
    <nav
      style={{
        padding: 12,
        borderBottom: "1px solid #ddd",
        display: "flex",
        gap: 16,
      }}
    >
      <Link href="/">Home</Link>

      {token && (
        <>
          <Link href="/chat">Chats</Link>
          <span>👤 {user?.username}</span>
          <button onClick={logout}>Logout</button>
        </>
      )}
    </nav>
  );
}
