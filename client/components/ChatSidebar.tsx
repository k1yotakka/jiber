"use client";

import Link from "next/link";
import { useQuery } from "@apollo/client";
import { MY_CHATS_QUERY } from "@/lib/graphql/chat";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth";

export default function ChatSidebar() {
  const pathname = usePathname();

  const token = useAuthStore((s) => s.token);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);

  const { data, loading, error } = useQuery(MY_CHATS_QUERY, {
    skip: !hasHydrated || !token, // 🔥 ВОТ ОНО
  });

  if (!hasHydrated || !token) {
    return (
      <p className="text-zinc-400 text-sm">
        Loading chats…
      </p>
    );
  }

  if (loading)
    return <p className="text-zinc-400 text-sm">Loading chats…</p>;

  if (error)
    return <p className="text-red-400 text-sm">{error.message}</p>;

  return (
    <div className="space-y-1">
      <h4 className="text-xs uppercase tracking-wide text-zinc-400 mb-2">
        Chats
      </h4>

      {data.myChats.map((chat: any) => {
        const active = pathname === `/chat/${chat.id}`;

        return (
          <Link
            key={chat.id}
            href={`/chat/${chat.id}`}
            className={`block px-3 py-2 rounded-lg transition ${
              active
                ? "bg-zinc-800"
                : "hover:bg-zinc-800/60"
            }`}
          >
            <div className="font-medium truncate">
              {chat.displayTitle}
            </div>

            <div className="text-xs text-zinc-400 truncate">
              {chat.lastMessage
                ? `${chat.lastMessage.sender.username}: ${chat.lastMessage.text}`
                : "No messages yet"}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
