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
    updateProfile: async (
      _: any,
      { username, avatar }: { username?: string; avatar?: string },
      ctx: any
    ) => {
      const userId = requireAuth(ctx);

      const nextUsername = typeof username === "string" ? username.trim() : undefined;
      const nextAvatar = typeof avatar === "string" ? avatar.trim() : undefined;

      if (nextUsername !== undefined) {
        if (nextUsername.length < 3 || nextUsername.length > 30) {
          throw new GraphQLError("Username must be 3-30 characters", {
            extensions: { code: "BAD_REQUEST" },
          });
        }

        const exists = await User.findOne({
          _id: { $ne: userId },
          username: nextUsername,
          isDeleted: false,
        });

        if (exists) {
          throw new GraphQLError("Username already taken", {
            extensions: { code: "BAD_REQUEST" },
          });
        }
      }

      const update: any = {};
      if (nextUsername !== undefined) update.username = nextUsername;
      if (nextAvatar !== undefined) update.avatar = nextAvatar;

      if (Object.keys(update).length === 0) {
        const me = await User.findOne({ _id: userId, isDeleted: false });
        if (!me) {
          throw new GraphQLError("User not found", {
            extensions: { code: "NOT_FOUND" },
          });
        }
        return me;
      }

      const updated = await User.findOneAndUpdate(
        { _id: userId, isDeleted: false },
        update,
        { new: true }
      );

      if (!updated) {
        throw new GraphQLError("User not found", {
          extensions: { code: "NOT_FOUND" },
        });
      }

      return updated;
    },

    changePassword: async (
      _: any,
      { oldPassword, newPassword }: { oldPassword: string; newPassword: string },
      ctx: any
    ) => {
      const userId = requireAuth(ctx);

      if (!newPassword || newPassword.trim().length < 6) {
        throw new GraphQLError("New password must be at least 6 characters", {
          extensions: { code: "BAD_REQUEST" },
        });
      }

      const user = await User.findOne({ _id: userId, isDeleted: false });
      if (!user) {
        throw new GraphQLError("User not found", {
          extensions: { code: "NOT_FOUND" },
        });
      }

      const ok = await bcrypt.compare(oldPassword, user.passwordHash);
      if (!ok) {
        throw new GraphQLError("Old password is incorrect", {
          extensions: { code: "UNAUTHORIZED" },
        });
      }

      const passwordHash = await bcrypt.hash(newPassword, 10);

      await User.updateOne(
        { _id: userId },
        { passwordHash }
      );

      return true;
    },
  },
};
