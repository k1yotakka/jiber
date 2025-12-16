import { GraphQLError } from "graphql";
import { Post } from "../../models/Post";
import { Comment } from "../../models/Comment";
import { Like } from "../../models/Like";
import { requireAuth } from "../helpers/requireAuth";

/* ======================
   helpers
====================== */

function serializePost(post: any) {
  return {
    ...post,
    id: post._id.toString(),
    authorId: post.authorId.toString(),
    createdAt: post.createdAt?.toISOString(),
    updatedAt: post.updatedAt?.toISOString?.(),
  };
}

function serializeComment(comment: any) {
  return {
    ...comment,
    id: comment._id.toString(),
    authorId: comment.authorId.toString(),
    postId: comment.postId.toString(),
    createdAt: comment.createdAt?.toISOString(),
  };
}

/* ======================
   resolvers
====================== */

export const postResolvers = {
  Query: {
    feed: async (_: any, { limit = 20, offset = 0 }: any) => {
      const posts = await Post.find({ isDeleted: false })
        .sort({ createdAt: -1 })
        .skip(offset)
        .limit(limit)
        .lean();

      return posts.map(serializePost);
    },

    post: async (_: any, { id }: any) => {
      const post = await Post.findOne({
        _id: id,
        isDeleted: false,
      }).lean();

      if (!post) return null;

      return serializePost(post);
    },

    myPosts: async (_: any, __: any, ctx: any) => {
      const userId = requireAuth(ctx);

      const posts = await Post.find({
        authorId: userId,
        isDeleted: false,
      })
        .sort({ createdAt: -1 })
        .lean();

      return posts.map(serializePost);
    },

    comments: async (_: any, { postId }: any) => {
      const comments = await Comment.find({
        postId,
        isDeleted: false,
      })
        .sort({ createdAt: 1 })
        .lean();

      return comments.map(serializeComment);
    },
  },

  Mutation: {
    createPost: async (_: any, { text, imageUrl }: any, ctx: any) => {
      const userId = requireAuth(ctx);

      const post = await Post.create({
        authorId: userId,
        text,
        imageUrl,
      });

      return serializePost(post.toObject());
    },

    updatePost: async (_: any, { postId, text }: any, ctx: any) => {
      const userId = requireAuth(ctx);

      const post = await Post.findOne({
        _id: postId,
        authorId: userId,
        isDeleted: false,
      });

      if (!post) {
        throw new GraphQLError("Post not found or forbidden", {
          extensions: { code: "FORBIDDEN" },
        });
      }

      post.text = text;
      await post.save();

      return serializePost(post.toObject());
    },

    deletePost: async (_: any, { postId }: any, ctx: any) => {
      const userId = requireAuth(ctx);

      const post = await Post.findOne({
        _id: postId,
        authorId: userId,
        isDeleted: false,
      });

      if (!post) {
        throw new GraphQLError("Post not found or forbidden", {
          extensions: { code: "FORBIDDEN" },
        });
      }

      post.isDeleted = true;
      await post.save();

      return true;
    },

    addComment: async (_: any, { postId, text }: any, ctx: any) => {
      const userId = requireAuth(ctx);

      const comment = await Comment.create({
        postId,
        authorId: userId,
        text,
      });

      return serializeComment(comment.toObject());
    },

    deleteComment: async (_: any, { commentId }: any, ctx: any) => {
      const userId = requireAuth(ctx);

      const comment = await Comment.findOne({
        _id: commentId,
        authorId: userId,
        isDeleted: false,
      });

      if (!comment) {
        throw new GraphQLError("Forbidden", {
          extensions: { code: "FORBIDDEN" },
        });
      }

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
