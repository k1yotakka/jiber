import { Schema, model } from "mongoose";

const LikeSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
  targetType: { type: String, enum: ["POST", "COMMENT"] },
  targetId: { type: Schema.Types.ObjectId, index: true }
});

LikeSchema.index({ userId: 1, targetType: 1, targetId: 1 }, { unique: true });

export const Like = model("Like", LikeSchema);
