"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { gql, useQuery, useMutation, useSubscription } from "@apollo/client";
import { useAuthStore } from "@/lib/store/auth";
import ChatMembers from "@/components/ChatMembers";
import ImageUploader from "@/components/ImageUploader";

/* =======================
   GraphQL
======================= */

const MESSAGES_QUERY = gql`
  query Messages($chatId: ID!) {
    messages(chatId: $chatId) {
      id
      text
      imageUrl
      createdAt
      sender {
        id
        username
        avatar
      }
    }
  }
`;

const SEND_MESSAGE_MUTATION = gql`
  mutation SendMessage(
    $chatId: ID!
    $text: String
    $imageUrl: String
  ) {
    sendMessage(
      chatId: $chatId
      text: $text
      imageUrl: $imageUrl
    ) {
      id
    }
  }
`;

const LEAVE_CHAT_MUTATION = gql`
  mutation LeaveChat($chatId: ID!) {
    leaveChat(chatId: $chatId)
  }
`;

const MESSAGE_SUBSCRIPTION = gql`
  subscription MessageAdded($chatId: ID!) {
    messageAdded(chatId: $chatId) {
      id
      text
      imageUrl
      createdAt
      sender {
        id
        username
        avatar
      }
    }
  }
`;

/* =======================
   Page
======================= */

export default function ChatPage() {
  const params = useParams();
  const router = useRouter();
  const chatId = params.id as string;

  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);

  const [text, setText] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [showMembers, setShowMembers] = useState(false);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  if (!token) return null;

  /* ---------- load ---------- */
  const { loading } = useQuery(MESSAGES_QUERY, {
    variables: { chatId },
    onCompleted: (d) => {
      setMessages([...d.messages].reverse());
    },
  });

  useSubscription(MESSAGE_SUBSCRIPTION, {
    variables: { chatId },
    onData: ({ data }) => {
      const msg = data.data?.messageAdded;
      if (!msg) return;

      setMessages((prev) =>
        prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
      );
    },
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* ---------- mutations ---------- */
  const [sendMessage] = useMutation(SEND_MESSAGE_MUTATION);
  const [leaveChat] = useMutation(LEAVE_CHAT_MUTATION, {
    onCompleted: () => router.push("/chat"),
  });

  const submit = async () => {
    if (!text.trim() && !imageUrl) return;

    await sendMessage({
      variables: {
        chatId,
        text: text.trim() || null,
        imageUrl,
      },
    });

    setText("");
    setImageUrl(null);
  };

  /* =======================
     DRAG & DROP
  ======================= */

  const onDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;

    const input = document.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;

    if (input) {
      const dt = new DataTransfer();
      dt.items.add(file);
      input.files = dt.files;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };

  if (loading) {
    return <p className="text-zinc-400">Loading chat…</p>;
  }

  return (
    <div
      className={`flex flex-col h-full bg-zinc-900 text-white ${
        dragOver ? "ring-2 ring-indigo-500" : ""
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
    >
      {/* ================= HEADER ================= */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-zinc-700">
        <div className="font-semibold">Chat</div>

        <div className="flex gap-3 text-sm">
          <button
            onClick={() => setShowMembers(true)}
            className="text-zinc-300 hover:text-white"
          >
            👥 Members
          </button>

          <button
            onClick={() => leaveChat({ variables: { chatId } })}
            className="text-red-400 hover:text-red-300"
          >
            Leave
          </button>
        </div>
      </div>

      {/* ================= MESSAGES ================= */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((m) => {
          const isMe = m.sender.id === user?.id;

          return (
            <div
              key={m.id}
              className={`flex ${isMe ? "justify-end" : "justify-start"}`}
            >
              <div className="flex items-end gap-2 max-w-[70%]">
                {/* AVATAR */}
                {!isMe && (
                  <img
                    src={m.sender.avatar || "/avatar-default.png"}
                    className="w-8 h-8 rounded-full object-cover"
                    alt="avatar"
                  />
                )}

                <div>
                  {!isMe && (
                    <div className="text-xs text-zinc-400 mb-1">
                      @{m.sender.username}
                    </div>
                  )}

                  <div
                    className={`px-3 py-2 rounded-2xl text-sm ${
                      isMe
                        ? "bg-indigo-500 rounded-br-sm"
                        : "bg-zinc-800 rounded-bl-sm"
                    }`}
                  >
                    {m.imageUrl && (
                      <img
                        src={m.imageUrl}
                        className="mb-2 rounded-lg cursor-pointer"
                        onClick={() => setFullscreenImage(m.imageUrl)}
                      />
                    )}
                    {m.text}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        <div ref={bottomRef} />
      </div>

      {/* ================= PREVIEW ================= */}
      {imageUrl && (
        <div className="px-4 pb-2">
          <div className="relative inline-block">
            <img
              src={imageUrl}
              className="max-h-40 rounded-xl border border-zinc-700 cursor-pointer"
              onClick={() => setFullscreenImage(imageUrl)}
            />

            <button
              onClick={() => setImageUrl(null)}
              className="absolute -top-2 -right-2 bg-black/70 rounded-full w-6 h-6 text-xs hover:bg-red-500"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* ================= INPUT ================= */}
      <div className="border-t border-zinc-700 p-3 flex items-center gap-2">
        <ImageUploader onUploaded={(url) => setImageUrl(url)} />

        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message…"
          className="flex-1 bg-zinc-800 border border-zinc-700 rounded-full px-4 py-2 text-sm"
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />

        <button
          onClick={submit}
          className="px-4 py-2 bg-indigo-500 rounded-full text-sm hover:bg-indigo-400"
        >
          Send
        </button>
      </div>

      {/* ================= MEMBERS ================= */}
      {showMembers && (
        <ChatMembers
          chatId={chatId}
          onClose={() => setShowMembers(false)}
        />
      )}

      {/* ================= FULLSCREEN ================= */}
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
