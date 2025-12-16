"use client";

import { useState } from "react";
import { gql, useMutation } from "@apollo/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/lib/store/auth";

const REGISTER_MUTATION = gql`
  mutation Register($username: String!, $email: String!, $password: String!) {
    register(username: $username, email: $email, password: $password) {
      token
      user {
        id
        username
        email
      }
    }
  }
`;

export default function RegisterPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [register, { loading, error }] = useMutation(REGISTER_MUTATION, {
    onCompleted: (data) => {
      setAuth(data.register.token, data.register.user);
      router.replace("/feed");
    },
  });

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm bg-panel border border-border rounded-2xl p-8">
        <h1 className="text-2xl font-semibold mb-6">Register</h1>

        <input
          className="w-full mb-3 px-3 py-2 rounded-md bg-bg border border-border focus:ring-2 focus:ring-accent"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          className="w-full mb-3 px-3 py-2 rounded-md bg-bg border border-border focus:ring-2 focus:ring-accent"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="w-full mb-4 px-3 py-2 rounded-md bg-bg border border-border focus:ring-2 focus:ring-accent"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={() =>
            register({ variables: { username, email, password } })
          }
          disabled={loading}
          className="w-full py-2 rounded-md bg-accent hover:bg-indigo-500 transition"
        >
          Create account
        </button>

        {error && (
          <p className="mt-3 text-sm text-danger">{error.message}</p>
        )}

        <p className="mt-5 text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="text-accent hover:underline">
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}
