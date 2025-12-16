"use client";

import { useState } from "react";
import { gql, useQuery, useMutation } from "@apollo/client";
import { useAuthStore } from "@/lib/store/auth";

/* =======================
   GraphQL
======================= */

const CHAT_MEMBERS_QUERY = gql`
  query ChatMembers($chatId: ID!) {
    chatMembers(chatId: $chatId) {
      user {
        id
        username
        email
      }
      role
    }
  }
`;

const SEARCH_USERS_QUERY = gql`
  query SearchUsers($query: String!) {
    searchUsers(query: $query) {
      id
      username
      email
    }
  }
`;

const ADD_MEMBER_MUTATION = gql`
  mutation AddMember($chatId: ID!, $userId: ID!) {
    addMemberToChat(chatId: $chatId, userId: $userId)
  }
`;

const SET_ROLE_MUTATION = gql`
  mutation SetRole($chatId: ID!, $userId: ID!, $role: String!) {
    setMemberRole(chatId: $chatId, userId: $userId, role: $role)
  }
`;

const REMOVE_MEMBER_MUTATION = gql`
  mutation RemoveMember($chatId: ID!, $userId: ID!) {
    removeMember(chatId: $chatId, userId: $userId)
  }
`;

/* =======================
   Component
======================= */

export default function ChatMembers({
  chatId,
  onClose,
}: {
  chatId: string;
  onClose: () => void;
}) {
  const currentUser = useAuthStore((s) => s.user);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const { data, loading, error, refetch } = useQuery(
    CHAT_MEMBERS_QUERY,
    { variables: { chatId } }
  );

  const members = data?.chatMembers ?? [];

  const { data: searchData } = useQuery(SEARCH_USERS_QUERY, {
    variables: { query: search },
    skip: search.length < 2,
  });

  const [addMember] = useMutation(ADD_MEMBER_MUTATION, {
    onCompleted: () => refetch(),
  });

  const [setRole] = useMutation(SET_ROLE_MUTATION, {
    onCompleted: () => refetch(),
  });

  const [removeMember] = useMutation(REMOVE_MEMBER_MUTATION, {
    onCompleted: () => refetch(),
  });

  if (loading)
    return (
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center">
        <div className="text-muted">Loading members…</div>
      </div>
    );

  if (error)
    return (
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center text-danger">
        {error.message}
      </div>
    );

  const myRole = members.find(
    (m: any) => m.user.id === currentUser?.id
  )?.role;

  const canManage = myRole === "OWNER" || myRole === "ADMIN";

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[420px] max-h-[80vh] overflow-y-auto bg-panel border border-border rounded-xl p-4"
      >
        {/* HEADER */}
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold">Members</h3>
          <button
            onClick={onClose}
            className="text-muted hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* MEMBERS */}
        <div className="space-y-2">
          {members.map((m: any) => {
            const isMe = m.user.id === currentUser?.id;
            const isOwner = m.role === "OWNER";

            return (
              <div
                key={m.user.id}
                className="flex justify-between items-center border-b border-border pb-2"
              >
                <div>
                  <div className="font-medium">
                    @{m.user.username}
                  </div>
                  <div className="text-xs text-muted">
                    {m.role}
                    {isMe && " (you)"}
                  </div>
                </div>

                {canManage && !isMe && !isOwner && (
                  <div className="flex gap-2">
                    <select
                      value={m.role}
                      onChange={(e) =>
                        setRole({
                          variables: {
                            chatId,
                            userId: m.user.id,
                            role: e.target.value,
                          },
                        })
                      }
                      className="bg-bg border border-border rounded px-2 py-1 text-sm"
                    >
                      <option value="MEMBER">MEMBER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>

                    <button
                      onClick={() =>
                        removeMember({
                          variables: {
                            chatId,
                            userId: m.user.id,
                          },
                        })
                      }
                      className="text-danger text-sm hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* ADD MEMBER */}
        {canManage && (
          <>
            <button
              onClick={() => setShowAdd(!showAdd)}
              className="mt-4 w-full py-2 rounded-md border border-border hover:bg-bg transition"
            >
              + Add member
            </button>

            {showAdd && (
              <div className="mt-3 space-y-2">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search user…"
                  className="w-full px-3 py-2 rounded-md bg-bg border border-border focus:ring-2 focus:ring-accent"
                />

                {searchData?.searchUsers?.map((u: any) => (
                  <div
                    key={u.id}
                    className="flex justify-between items-center text-sm"
                  >
                    <span>@{u.username}</span>
                    <button
                      onClick={() =>
                        addMember({
                          variables: {
                            chatId,
                            userId: u.id,
                          },
                        })
                      }
                      className="text-accent hover:underline"
                    >
                      Add
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
