import { Schema, model } from "mongoose";

const CommentSchema = new Schema(
  {
    postId: { type: Schema.Types.ObjectId, ref: "Post", index: true },
    authorId: { type: Schema.Types.ObjectId, ref: "User" },
    text: { type: String, required: true },
    isDeleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Comment = model("Comment", CommentSchema);
