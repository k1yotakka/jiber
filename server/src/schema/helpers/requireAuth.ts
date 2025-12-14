import { GraphQLError } from "graphql";

export function requireAuth(ctx: { userId?: string }) {
  if (!ctx.userId) {
    throw new GraphQLError("Not authenticated", {
      extensions: { code: "UNAUTHORIZED" },
    });
  }
  return ctx.userId;
}
