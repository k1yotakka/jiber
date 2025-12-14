import { Schema, model, Types } from "mongoose";

const PostSchema = new Schema(
  {
    authorId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    text: { type: String, required: true },
    imageUrl: String,
    likesCount: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Post = model("Post", PostSchema);
