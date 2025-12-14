import { Schema, model, Types, Document } from "mongoose";

export type ChatType = "DM" | "GROUP" | "CHANNEL";

export interface IChat extends Document {
  type: ChatType;
  title?: string;
  ownerId: Types.ObjectId;
  isPrivate: boolean;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ChatSchema = new Schema<IChat>(
  {
    type: {
      type: String,
      enum: ["DM", "GROUP", "CHANNEL"],
      required: true,
      index: true,
    },
    title: {
      type: String,
      maxlength: 100,
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    isPrivate: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

export const Chat = model<IChat>("Chat", ChatSchema);
