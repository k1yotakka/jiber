"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/lib/store/auth";
import { LOGIN_MUTATION } from "@/lib/graphql/auth";

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [login, { loading, error }] = useMutation(LOGIN_MUTATION, {
    onCompleted: (data) => {
      setAuth(data.login.token, data.login.user);
      router.replace("/feed");
    },
  });

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm bg-panel border border-border rounded-2xl p-8">
        <h1 className="text-2xl font-semibold mb-6">Login</h1>

        <input
          className="w-full mb-3 px-3 py-2 rounded-md bg-bg border border-border focus:outline-none focus:ring-2 focus:ring-accent"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="w-full mb-4 px-3 py-2 rounded-md bg-bg border border-border focus:outline-none focus:ring-2 focus:ring-accent"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={() => login({ variables: { email, password } })}
          disabled={loading}
          className="w-full py-2 rounded-md bg-accent hover:bg-indigo-500 transition"
        >
          Login
        </button>

        {error && (
          <p className="mt-3 text-sm text-danger">{error.message}</p>
        )}

        <p className="mt-5 text-sm text-muted">
          No account?{" "}
          <Link href="/register" className="text-accent hover:underline">
            Register
          </Link>
        </p>
      </div>
    </main>
  );
}
