import { Chat } from "../../models/Chat";
import { Membership } from "../../models/Membership";
import { Message } from "../../models/Message";
import { requireAuth } from "../helpers/requireAuth";
import { publishMessage, messageIterator } from "../helpers/messageBus";
import { GraphQLError } from "graphql";

export const messageResolvers = {
  Mutation: {
    createChat: async (_: any, args: any, ctx: any) => {
      const userId = requireAuth(ctx);

      const chat = await Chat.create({
        type: args.type,
        title: args.title,
        ownerId: userId,
      });

      await Membership.create({
        userId,
        chatId: chat._id,
        role: "OWNER",
      });

      for (const memberId of args.memberIds) {
        await Membership.create({
          userId: memberId,
          chatId: chat._id,
          role: "MEMBER",
        });
      }

      return chat;
    },

    sendMessage: async (_: any, args: any, ctx: any) => {
        const userId = requireAuth(ctx);

        const member = await Membership.findOne({
            userId,
            chatId: args.chatId,
        });
        if (!member) {
            throw new GraphQLError("Not a member of chat", {
                extensions: { code: "FORBIDDEN" },
            });
        }

        const chat = await Chat.findById(args.chatId);
        if (
            chat?.type === "CHANNEL" &&
            member.role === "MEMBER"
        ) {
            throw new GraphQLError("Only admins can post in channels", {
                extensions: { code: "FORBIDDEN" },
            });
        }

        const type =
            args.text && args.imageUrl
            ? "MIXED"
            : args.imageUrl
            ? "IMAGE"
            : "TEXT";

        const message = await Message.create({
            chatId: args.chatId,
            senderId: userId,
            type,
            text: args.text,
            imageUrl: args.imageUrl,
        });

        publishMessage(message);
        return message;
    },

    joinChat: async (_: any, { chatId }: any, ctx: any) => {
      const userId = requireAuth(ctx);

      await Membership.create({
        userId,
        chatId,
        role: "MEMBER",
      });

      return true;
    },

    leaveChat: async (_: any, { chatId }: any, ctx: any) => {
      const userId = requireAuth(ctx);

      await Membership.deleteOne({ userId, chatId });
      return true;
    },
  },

  Subscription: {
    messageAdded: {
      subscribe: (_: any, { chatId }: any) => {
        return messageIterator(chatId);
      },
      resolve: (payload: any) => payload,
    },
  },
};
