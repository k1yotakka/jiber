import { GraphQLError } from "graphql";
import { Post } from "../../models/Post";
import { Comment } from "../../models/Comment";
import { Like } from "../../models/Like";
import { requireAuth } from "../helpers/requireAuth";

export const postResolvers = {
  Query: {
    feed: async (_: any, { limit, offset }: any) =>
      Post.find({ isDeleted: false })
        .sort({ createdAt: -1 })
        .skip(offset)
        .limit(limit),

    post: async (_: any, { id }: any) =>
      Post.findOne({ _id: id, isDeleted: false }),

    myPosts: async (_: any, __: any, ctx: any) => {
      const userId = requireAuth(ctx);
      return Post.find({ authorId: userId, isDeleted: false });
    },

    comments: async (_: any, { postId }: any) =>
      Comment.find({ postId, isDeleted: false }).sort({ createdAt: 1 }),
  },

  Mutation: {
    createPost: async (_: any, { text, imageUrl }: any, ctx: any) => {
      const userId = requireAuth(ctx);
      return Post.create({ authorId: userId, text, imageUrl });
    },

    updatePost: async (_: any, { postId, text }: any, ctx: any) => {
      const userId = requireAuth(ctx);
      const post = await Post.findOne({ _id: postId, authorId: userId });
      if (!post)
        throw new GraphQLError("Post not found or forbidden", {
          extensions: { code: "FORBIDDEN" },
        });

      post.text = text;
      await post.save();
      return post;
    },

    deletePost: async (_: any, { postId }: any, ctx: any) => {
      const userId = requireAuth(ctx);
      const post = await Post.findOne({ _id: postId, authorId: userId });
      if (!post)
        throw new GraphQLError("Post not found or forbidden", {
          extensions: { code: "FORBIDDEN" },
        });

      post.isDeleted = true;
      await post.save();
      return true;
    },

    addComment: async (_: any, { postId, text }: any, ctx: any) => {
      const userId = requireAuth(ctx);
      return Comment.create({ postId, authorId: userId, text });
    },

    deleteComment: async (_: any, { commentId }: any, ctx: any) => {
      const userId = requireAuth(ctx);
      const comment = await Comment.findOne({
        _id: commentId,
        authorId: userId,
      });
      if (!comment)
        throw new GraphQLError("Forbidden", {
          extensions: { code: "FORBIDDEN" },
        });

      comment.isDeleted = true;
      await comment.save();
      return true;
    },

    toggleLike: async (_: any, { targetType, targetId }: any, ctx: any) => {
      const userId = requireAuth(ctx);

      const existing = await Like.findOne({
        userId,
        targetType,
        targetId,
      });

      if (existing) {
        await Like.deleteOne({ _id: existing._id });
        if (targetType === "POST") {
          await Post.findByIdAndUpdate(targetId, {
            $inc: { likesCount: -1 },
          });
        }
        return false;
      }

      await Like.create({ userId, targetType, targetId });
      if (targetType === "POST") {
        await Post.findByIdAndUpdate(targetId, {
          $inc: { likesCount: 1 },
        });
      }
      return true;
    },
  },
};
