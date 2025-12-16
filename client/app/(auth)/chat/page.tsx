"use client";

import Link from "next/link";
import { useQuery } from "@apollo/client";
import { MY_CHATS_QUERY } from "@/lib/graphql/chat";

export default function ChatsPage() {
  const { data, loading, error } = useQuery(MY_CHATS_QUERY);

  if (loading) return <p className="text-zinc-400">Loading chats...</p>;
  if (error) return <p className="text-red-400">{error.message}</p>;

  return (
    <div className="max-w-xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Chats</h1>
        <div className="space-x-3 text-sm">
          <Link href="/new/chat" className="text-indigo-400 hover:underline">
            New chat
          </Link>
          <Link href="/new/channel" className="text-indigo-400 hover:underline">
            New channel
          </Link>
        </div>
      </div>

      <div className="space-y-2">
        {data.myChats.map((chat: any) => (
          <Link
            key={chat.id}
            href={`/chat/${chat.id}`}
            className="block p-4 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition"
          >
            <div className="font-medium">{chat.displayTitle}</div>
            <div className="text-sm text-zinc-400 truncate">
              {chat.lastMessage
                ? `${chat.lastMessage.sender.username}: ${chat.lastMessage.text}`
                : "No messages yet"}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
