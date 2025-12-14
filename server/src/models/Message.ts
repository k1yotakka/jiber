import { Schema, model, Types, Document } from "mongoose";

export type MessageType = "TEXT" | "IMAGE" | "MIXED";

export interface IMessage extends Document {
  chatId: Types.ObjectId;
  senderId: Types.ObjectId;
  type: MessageType;
  text?: string;
  imageUrl?: string;
  isEdited: boolean;
  isDeleted: boolean;
  createdAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    chatId: {
      type: Schema.Types.ObjectId,
      ref: "Chat",
      required: true,
      index: true,
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["TEXT", "IMAGE", "MIXED"],
      required: true,
      index: true,
    },
    text: {
      type: String,
      maxlength: 4000,
    },
    imageUrl: {
      type: String,
    },
    isEdited: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

MessageSchema.index({ chatId: 1, createdAt: -1 });

export const Message = model<IMessage>("Message", MessageSchema);