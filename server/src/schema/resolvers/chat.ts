import { Chat } from "../../models/Chat";
import { Membership } from "../../models/Membership";
import { Message } from "../../models/Message";
import { requireAuth } from "../helpers/requireAuth";
import { requireRole } from "../helpers/requireRole";
import { GraphQLError } from "graphql";
import { User } from "../../models/User";

export const chatResolvers = {
  Query: {
    myChats: async (_: any, __: any, ctx: any) => {
      const userId = requireAuth(ctx);

      const memberships = await Membership.find({ userId });
      const chatIds = memberships.map((m) => m.chatId);

      return Chat.find({ _id: { $in: chatIds }, isDeleted: false });
    },

    chat: async (_: any, { id }: any, ctx: any) => {
      const userId = requireAuth(ctx);

      const member = await Membership.findOne({ userId, chatId: id });
      if (!member) return null;

      return Chat.findById(id);
    },

    messages: async (_: any, { chatId, limit }: any, ctx: any) => {
      const userId = requireAuth(ctx);

      const member = await Membership.findOne({ userId, chatId });
      if (!member) return [];

      return Message.find({ chatId, isDeleted: false })
        .sort({ createdAt: -1 })
        .limit(limit);
    },

    myProfile: async (_: any, __: any, ctx: any) => {
        const userId = requireAuth(ctx);
        return User.findById(userId);
        },

        chatMembers: async (_: any, { chatId }: any, ctx: any) => {
        const userId = requireAuth(ctx);

        const member = await Membership.findOne({ userId, chatId });
        if (!member) {
            throw new GraphQLError("Forbidden", {
            extensions: { code: "FORBIDDEN" },
            });
        }

        const memberships = await Membership.find({ chatId });
        const userIds = memberships.map((m) => m.userId);

        return User.find({ _id: { $in: userIds } });
    },
  },

  Mutation: {
    updateChatTitle: async (_: any, { chatId, title }: any, ctx: any) => {
      await requireRole(ctx, chatId, ["OWNER", "ADMIN"]);

      const chat = await Chat.findByIdAndUpdate(
        chatId,
        { title },
        { new: true }
      );

      return chat;
    },

    setMemberRole: async (
      _: any,
      { chatId, userId, role }: any,
      ctx: any
    ) => {
      // ТОЛЬКО OWNER
      await requireRole(ctx, chatId, ["OWNER"]);

      await Membership.updateOne(
        { chatId, userId },
        { role }
      );

      return true;
    },

    removeMember: async (
      _: any,
      { chatId, userId }: any,
      ctx: any
    ) => {
      await requireRole(ctx, chatId, ["OWNER", "ADMIN"]);

      await Membership.deleteOne({ chatId, userId });
      return true;
    },
    addMemberToChat: async (
        _: any,
        { chatId, userId }: any,
        ctx: any
        ) => {
        await requireRole(ctx, chatId, ["OWNER", "ADMIN"]);

        const exists = await Membership.findOne({ chatId, userId });
        if (exists) {
            throw new GraphQLError("User already in chat", {
            extensions: { code: "BAD_REQUEST" },
            });
        }

        await Membership.create({
            chatId,
            userId,
            role: "MEMBER",
        });

        return true;
    },
  },
};
