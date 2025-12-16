"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client";
import {
  COMMENTS_QUERY,
  ADD_COMMENT_MUTATION,
  DELETE_COMMENT_MUTATION,
} from "@/lib/graphql/comment";
import { useAuthStore } from "@/lib/store/auth";

export default function Comments({ postId }: { postId: string }) {
  const user = useAuthStore((s) => s.user);
  const [text, setText] = useState("");

  const { data, loading, refetch } = useQuery(COMMENTS_QUERY, {
    variables: { postId },
  });

  const [addComment] = useMutation(ADD_COMMENT_MUTATION, {
    onCompleted: () => {
      setText("");
      refetch();
    },
  });

  const [deleteComment] = useMutation(DELETE_COMMENT_MUTATION, {
    onCompleted: () => refetch(),
  });

  if (loading)
    return <p className="text-zinc-400 text-sm">Loading comments…</p>;

  return (
    <div className="space-y-3 mt-3">
      {data.comments.map((c: any) => {
        const isMe = c.author.id === user?.id;

        return (
          <div key={c.id} className="text-sm">
            <div className="text-xs text-zinc-400">
              {isMe ? "You" : `@${c.author.username}`}
            </div>

            <div>{c.text}</div>

            {isMe && (
              <button
                onClick={() =>
                  deleteComment({
                    variables: { commentId: c.id },
                  })
                }
                className="text-xs text-red-400"
              >
                Delete
              </button>
            )}
          </div>
        );
      })}

      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment…"
          className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2"
        />
        <button
          onClick={() =>
            addComment({ variables: { postId, text } })
          }
          className="px-3 bg-indigo-500 rounded-lg"
        >
          Send
        </button>
      </div>
    </div>
  );
}
