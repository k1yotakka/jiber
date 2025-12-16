import { authResolvers } from "./auth";
import { testResolvers } from "./test";
import { chatResolvers } from "./chat";
import { messageResolvers } from "./message";
import { postResolvers } from "./post";
import { User } from "../../models/User";
import { Message } from "../../models/Message";
import { Membership } from "../../models/Membership";
import { Post } from "../../models/Post";

export const resolvers = {
  Query: {
    ...testResolvers.Query,
    ...authResolvers.Query,
    ...chatResolvers.Query,
    ...postResolvers.Query
  },
  Mutation: {
    ...testResolvers.Mutation,
    ...authResolvers.Mutation,
    ...messageResolvers.Mutation,
    ...chatResolvers.Mutation,
    ...postResolvers.Mutation,
  },
  Subscription: {
    ...testResolvers.Subscription,
    ...messageResolvers.Subscription,
  },

  User: {
    id: (user: any) => user._id.toString(),
  },

  Post: {
    id: (post: any) => post._id.toString(),
    author: async (post: any) => {
      return User.findById(post.authorId);
    },
  },

  Chat: {
    id: (chat: any) => chat._id.toString(),
    lastMessage: async (chat: any) => {
      return Message.findOne({ chatId: chat._id })
        .sort({ createdAt: -1 })
        .limit(1);
    },

    displayTitle: async (chat: any, _: any, ctx: any) => {
      if (chat.type !== "DM") {
        return chat.title ?? "Chat";
      }

      const userId = ctx.userId;
      if (!userId) return "Private chat";

      const members = await Membership.find({ chatId: chat._id });

      const otherMember = members.find(
        (m) => m.userId.toString() !== userId
      );

      if (!otherMember) return "Private chat";

      const user = await User.findById(otherMember.userId);
      return user?.username ?? "Private chat";
    },
  },
  Message: {
    id: (msg: any) => msg._id.toString(),
    sender: async (msg: any) => {
      return User.findById(msg.senderId);
    },
  },

  Comment: {
    id: (comment: any) => comment._id.toString(),
    author: async (comment: any) => {
      return User.findById(comment.authorId);
    },
  },
};
