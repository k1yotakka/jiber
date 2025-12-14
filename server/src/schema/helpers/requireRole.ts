import { GraphQLError } from "graphql";
import { Membership, MemberRole } from "../../models/Membership";

export async function requireRole(
  ctx: { userId?: string },
  chatId: string,
  roles: MemberRole[]
) {
  if (!ctx.userId) {
    throw new GraphQLError("Not authenticated", {
      extensions: { code: "UNAUTHORIZED" },
    });
  }

  const membership = await Membership.findOne({
    userId: ctx.userId,
    chatId,
  });

  if (!membership || !roles.includes(membership.role)) {
    throw new GraphQLError("Forbidden", {
      extensions: { code: "FORBIDDEN" },
    });
  }

  return membership;
}
