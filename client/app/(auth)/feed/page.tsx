"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client";
import {
  FEED_QUERY,
  CREATE_POST_MUTATION,
  DELETE_POST_MUTATION,
  TOGGLE_LIKE_MUTATION,
} from "@/lib/graphql/post";
import { useAuthStore } from "@/lib/store/auth";
import Comments from "@/components/Comments";
import ImageUploader from "@/components/ImageUploader";

export default function FeedPage() {
  const { user } = useAuthStore();

  const [text, setText] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [openComments, setOpenComments] = useState<string | null>(null);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  const { data, loading, error, refetch } = useQuery(FEED_QUERY);

  const [createPost] = useMutation(CREATE_POST_MUTATION, {
    onCompleted: () => {
      setText("");
      setImageUrl(null);
      refetch();
    },
  });

  const [deletePost] = useMutation(DELETE_POST_MUTATION, {
    onCompleted: () => refetch(),
  });

  const [toggleLike] = useMutation(TOGGLE_LIKE_MUTATION, {
    onCompleted: () => refetch(),
  });

  if (loading) return <p className="text-zinc-400">Loading feed…</p>;
  if (error) return <p className="text-red-400">{error.message}</p>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-xl font-semibold">Feed</h1>

      {/* ================= CREATE POST ================= */}
      <div className="bg-zinc-800 rounded-xl p-4 space-y-3">
        <textarea
          className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 resize-none"
          placeholder="What’s on your mind?"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        {/* IMAGE PREVIEW */}
        {imageUrl && (
          <div className="relative inline-block">
            <img
              src={imageUrl}
              className="max-h-48 rounded-xl border border-zinc-700 cursor-pointer"
              onClick={() => setFullscreenImage(imageUrl)}
            />
            <button
              onClick={() => setImageUrl(null)}
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-black/70 text-xs hover:bg-red-500"
            >
              ✕
            </button>
          </div>
        )}

        <div className="flex items-center justify-between">
          <ImageUploader onUploaded={(url) => setImageUrl(url)} />

          <button
            onClick={() =>
              createPost({
                variables: {
                  text: text.trim(),
                  imageUrl,
                },
              })
            }
            disabled={!text.trim() && !imageUrl}
            className="px-4 py-2 bg-indigo-500 hover:bg-indigo-400 rounded-lg disabled:opacity-50"
          >
            Post
          </button>
        </div>
      </div>

      {/* ================= POSTS ================= */}
      {data.feed.map((post: any) => (
        <div
          key={post.id}
          className="bg-zinc-800 rounded-xl p-4 space-y-2"
        >
          <div className="flex items-center gap-2 text-sm font-medium">
            <img
              src={post.author.avatar || "/avatar-default.png"}
              className="w-8 h-8 rounded-full object-cover"
            />
            @{post.author.username}
          </div>

          {post.imageUrl && (
            <img
              src={post.imageUrl}
              className="rounded-xl cursor-pointer max-h-[420px]"
              onClick={() => setFullscreenImage(post.imageUrl)}
            />
          )}

          <div>{post.text}</div>

          <div className="text-xs text-zinc-400">
            {new Date(post.createdAt).toLocaleString()}
          </div>

          <div className="flex gap-4 text-sm">
            <button
              onClick={() =>
                toggleLike({
                  variables: { targetId: post.id },
                })
              }
            >
              ❤️ {post.likesCount}
            </button>

            <button
              onClick={() =>
                setOpenComments(
                  openComments === post.id ? null : post.id
                )
              }
            >
              💬 Comments
            </button>

            {post.authorId === user?.id && (
              <button
                onClick={() =>
                  deletePost({ variables: { postId: post.id } })
                }
                className="text-red-400"
              >
                Delete
              </button>
            )}
          </div>

          {openComments === post.id && (
            <Comments postId={post.id} />
          )}
        </div>
      ))}

      {/* ================= FULLSCREEN IMAGE ================= */}
      {fullscreenImage && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center"
          onClick={() => setFullscreenImage(null)}
        >
          <img
            src={fullscreenImage}
            className="max-h-[90vh] max-w-[90vw] rounded-xl"
          />
        </div>
      )}
    </div>
  );
}
