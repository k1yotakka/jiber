"use client";

import { useState } from "react";
import { gql, useQuery, useMutation } from "@apollo/client";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth";

/* =======================
   GraphQL
======================= */

const SEARCH_USERS_QUERY = gql`
  query SearchUsers($query: String!) {
    searchUsers(query: $query) {
      id
      username
    }
  }
`;

const CREATE_CHAT_MUTATION = gql`
  mutation CreateChat(
    $type: String!
    $title: String
    $memberIds: [ID!]!
  ) {
    createChat(type: $type, title: $title, memberIds: $memberIds) {
      id
    }
  }
`;

/* =======================
   Page
======================= */

export default function NewChatPage() {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);

  const [mode, setMode] = useState<"DM" | "GROUP">("DM");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<any[]>([]);
  const [title, setTitle] = useState("");

  if (!token) {
    return <p style={{ padding: 20 }}>Not authenticated</p>;
  }

  const { data } = useQuery(SEARCH_USERS_QUERY, {
    variables: { query },
    skip: query.length < 1,
  });

  const [createChat, { loading }] = useMutation(CREATE_CHAT_MUTATION, {
    onCompleted: (data) => {
      router.push(`/chat/${data.createChat.id}`);
    },
  });

  const toggleUser = (user: any) => {
    setSelected((prev) =>
      prev.some((u) => u.id === user.id)
        ? prev.filter((u) => u.id !== user.id)
        : [...prev, user]
    );
  };

  const submit = async () => {
    if (mode === "DM" && selected.length !== 1) return;
    if (mode === "GROUP" && (!title || selected.length < 1)) return;

    await createChat({
      variables: {
        type: mode,
        title: mode === "GROUP" ? title : null,
        memberIds: selected.map((u) => u.id),
      },
    });
  };

  return (
    <main style={{ padding: 20 }}>
      <h2>New Chat</h2>

      {/* MODE */}
      <div style={{ marginBottom: 12 }}>
        <button
          onClick={() => setMode("DM")}
          disabled={mode === "DM"}
        >
          New DM
        </button>
        <button
          onClick={() => setMode("GROUP")}
          disabled={mode === "GROUP"}
          style={{ marginLeft: 8 }}
        >
          New Group
        </button>
      </div>

      {/* GROUP TITLE */}
      {mode === "GROUP" && (
        <input
          placeholder="Group title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ display: "block", marginBottom: 12 }}
        />
      )}

      {/* SEARCH */}
      <input
        placeholder="Search users"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ width: "100%", marginBottom: 12 }}
      />

      {/* RESULTS */}
      <div>
        {data?.searchUsers.map((u: any) => (
          <div
            key={u.id}
            onClick={() => toggleUser(u)}
            style={{
              padding: 8,
              cursor: "pointer",
              background: selected.some((s) => s.id === u.id)
                ? "#2b6cb0"
                : "#222",
              color: "#fff",
              marginBottom: 4,
            }}
          >
            {u.username}
          </div>
        ))}
      </div>

      {/* SUBMIT */}
      <button
        onClick={submit}
        disabled={loading}
        style={{ marginTop: 16 }}
      >
        Create
      </button>
    </main>
  );
}
