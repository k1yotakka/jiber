"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client";
import {
  MY_PROFILE_QUERY,
  UPDATE_PROFILE_MUTATION,
  CHANGE_PASSWORD_MUTATION,
} from "@/lib/graphql/profile";
import { useAuthStore } from "@/lib/store/auth";
import ImageUploader from "@/components/ImageUploader";

export default function ProfilePage() {
  const { logout, token, setAuth } = useAuthStore();

  const { data, loading, error, refetch } = useQuery(MY_PROFILE_QUERY);

  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [updateProfile, { loading: saving }] = useMutation(
    UPDATE_PROFILE_MUTATION,
    {
      onCompleted: (d) => {
        setAuth(token!, d.updateProfile);
        refetch();
      },
    }
  );

  const [changePassword, { loading: changing }] = useMutation(
    CHANGE_PASSWORD_MUTATION,
    {
      onCompleted: () => {
        setOldPassword("");
        setNewPassword("");
        alert("Password updated");
      },
    }
  );

  if (loading) return <p className="text-zinc-400">Loading…</p>;
  if (error) return <p className="text-red-400">{error.message}</p>;

  const { myProfile, myPosts } = data;

  /* ================= HANDLERS ================= */

  const saveProfile = async () => {
    await updateProfile({
      variables: {
        username: username || undefined,
        avatar: avatar || undefined,
      },
    });
  };

  const savePassword = async () => {
    if (!oldPassword || !newPassword) return;

    await changePassword({
      variables: { oldPassword, newPassword },
    });
  };

  return (
    <div className="max-w-2xl space-y-10">
      <h1 className="text-2xl font-semibold">Profile settings</h1>

      {/* ================= PROFILE CARD ================= */}
      <div className="bg-zinc-800 p-5 rounded-xl flex items-center gap-5">
        <div className="relative">
          {avatar || myProfile.avatar ? (
            <img
              src={avatar || myProfile.avatar}
              className="w-20 h-20 rounded-full object-cover"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-zinc-700 flex items-center justify-center text-2xl">
              👤
            </div>
          )}

          {/* UPLOAD */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">
            <ImageUploader
              variant="avatar"
              onUploaded={(url) => setAvatar(url)}
            />
          </div>
        </div>

        <div>
          <div className="font-semibold text-lg">
            @{myProfile.username}
          </div>
          <div className="text-sm text-zinc-400">
            {myProfile.email}
          </div>
        </div>
      </div>

      {/* ================= EDIT PROFILE ================= */}
      <div className="bg-zinc-800 p-5 rounded-xl space-y-4">
        <h2 className="font-semibold text-lg">Edit profile</h2>

        <input
          placeholder="New username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
        />

        <button
          onClick={saveProfile}
          disabled={saving}
          className="px-4 py-2 bg-indigo-500 rounded-lg text-sm hover:bg-indigo-400 disabled:opacity-50"
        >
          Save profile
        </button>
      </div>

      {/* ================= CHANGE PASSWORD ================= */}
      <div className="bg-zinc-800 p-5 rounded-xl space-y-4">
        <h2 className="font-semibold text-lg">Security</h2>

        <input
          type="password"
          placeholder="Old password"
          value={oldPassword}
          onChange={(e) => setOldPassword(e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
        />

        <input
          type="password"
          placeholder="New password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
        />

        <button
          onClick={savePassword}
          disabled={changing}
          className="px-4 py-2 bg-red-500 rounded-lg text-sm hover:bg-red-400 disabled:opacity-50"
        >
          Change password
        </button>
      </div>

      {/* ================= LOGOUT ================= */}
      <div className="border-t border-zinc-700 pt-6">
        <button
          onClick={logout}
          className="px-4 py-2 bg-zinc-700 rounded-lg text-sm hover:bg-zinc-600"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
