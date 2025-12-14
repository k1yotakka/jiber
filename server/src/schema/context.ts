import type { Request } from "express";
import { verifyToken } from "../utils/jwt";

export function buildContext({ req }: { req: Request }) {
  const auth = req.headers.authorization;
  let userId: string | undefined;

  if (auth?.startsWith("Bearer ")) {
    try {
      const token = auth.slice(7);
      const payload = verifyToken(token);
      userId = payload.userId;
    } catch {
      userId = undefined;
    }
  }

  return { userId };
}
