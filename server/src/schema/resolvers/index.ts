import { authResolvers } from "./auth";
import { testResolvers } from "./test";
import { chatResolvers } from "./chat";
import { messageResolvers } from "./message";
import { postResolvers } from "./post";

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
  Chat: {
    id: (chat: any) => chat._id.toString(),
  },
  Message: {
    id: (msg: any) => msg._id.toString(),
  },
};
