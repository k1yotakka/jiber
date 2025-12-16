"use client";

import { useState } from "react";
import { useMutation, gql } from "@apollo/client";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth";

/* =======================
   GraphQL
======================= */

const CREATE_CHANNEL_MUTATION = gql`
  mutation CreateChannel($title: String!) {
    createChat(
      type: "CHANNEL"
      title: $title
      memberIds: []
    ) {
      id
    }
  }
`;

/* =======================
   Page
======================= */

export default function CreateChannelPage() {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);

  const [title, setTitle] = useState("");

  const [createChannel, { loading, error }] = useMutation(
    CREATE_CHANNEL_MUTATION,
    {
      onCompleted: (data) => {
        router.push(`/chat/${data.createChat.id}`);
      },
    }
  );

  /* --- guards --- */
  if (!token) {
    return <p style={{ padding: 20 }}>Not authenticated</p>;
  }

  const submit = async () => {
    if (!title.trim()) return;

    await createChannel({
      variables: { title },
    });
  };

  return (
    <main style={{ padding: 24, maxWidth: 500 }}>
      <h2>Create Channel</h2>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Channel name"
        style={{
          width: "100%",
          padding: 10,
          marginTop: 12,
          borderRadius: 6,
          border: "1px solid #333",
        }}
      />

      <button
        onClick={submit}
        disabled={loading}
        style={{
          marginTop: 12,
          padding: "10px 16px",
        }}
      >
        Create
      </button>

      {error && (
        <p style={{ color: "red", marginTop: 12 }}>
          {error.message}
        </p>
      )}
    </main>
  );
}
