import { Schema, model, Types, Document } from "mongoose";

export type MemberRole = "OWNER" | "ADMIN" | "MEMBER";

export interface IMembership extends Document {
  userId: Types.ObjectId;
  chatId: Types.ObjectId;
  role: MemberRole;
  isMuted: boolean;
  joinedAt: Date;
}

const MembershipSchema = new Schema<IMembership>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    chatId: {
      type: Schema.Types.ObjectId,
      ref: "Chat",
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ["OWNER", "ADMIN", "MEMBER"],
      default: "MEMBER",
    },
    isMuted: {
      type: Boolean,
      default: false,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

MembershipSchema.index({ userId: 1, chatId: 1 }, { unique: true });

export const Membership = model<IMembership>("Membership", MembershipSchema);
