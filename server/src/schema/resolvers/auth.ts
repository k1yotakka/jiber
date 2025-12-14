import bcrypt from "bcrypt";
import { GraphQLError } from "graphql";
import { User } from "../../models/User";
import { signToken } from "../../utils/jwt";
import { registerSchema, loginSchema } from "../../validators/auth";
import { requireAuth } from "../helpers/requireAuth";

export const authResolvers = {
  Query: {
    me: async (_: any, __: any, ctx: { userId?: string }) => {
      if (!ctx.userId) return null;
      return User.findOne({ _id: ctx.userId, isDeleted: false });
    },
    searchUsers: async (_: any, { query }: any, ctx: any) => {
      requireAuth(ctx);

      return User.find({
        username: { $regex: query, $options: "i" },
        isDeleted: false,
      }).limit(10);
    },
  },

  Mutation: {
    register: async (_: any, args: any) => {
      const data = registerSchema.parse(args);

      const exists = await User.findOne({
        $or: [{ email: data.email }, { username: data.username }],
        isDeleted: false,
      });

      if (exists) {
        throw new GraphQLError("User already exists", {
          extensions: { code: "BAD_REQUEST" },
        });
      }

      const passwordHash = await bcrypt.hash(data.password, 10);

      const user = await User.create({
        username: data.username,
        email: data.email,
        passwordHash,
      });

      const token = signToken(user._id.toString());
      return { token, user };
    },

    login: async (_: any, args: any) => {
      const data = loginSchema.parse(args);

      const user = await User.findOne({
        email: data.email,
        isDeleted: false,
      });

      if (!user) {
        throw new GraphQLError("Invalid credentials", {
          extensions: { code: "UNAUTHORIZED" },
        });
      }

      const ok = await bcrypt.compare(data.password, user.passwordHash);
      if (!ok) {
        throw new GraphQLError("Invalid credentials", {
          extensions: { code: "UNAUTHORIZED" },
        });
      }

      const token = signToken(user._id.toString());
      return { token, user };
    },

  },
};
