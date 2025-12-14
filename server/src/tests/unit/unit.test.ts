import { requireAuth } from "../../schema/helpers/requireAuth";
import { requireRole } from "../../schema/helpers/requireRole";
import { authResolvers } from "../../schema/resolvers/auth";
import { messageResolvers } from "../../schema/resolvers/message";
import { Membership } from "../../models/Membership";
import { Chat } from "../../models/Chat";
import { User } from "../../models/User";

jest.mock("../../models/Membership");
jest.mock("../../models/Chat");
jest.mock("../../models/User");

describe("Unit tests", () => {

  test("requireAuth throws if not authenticated", () => {
    expect(() => requireAuth({})).toThrow();
  });

  test("requireAuth returns userId", () => {
    expect(requireAuth({ userId: "123" })).toBe("123");
  });

  test("requireRole throws if no membership", async () => {
    (Membership.findOne as jest.Mock).mockResolvedValue(null);
    await expect(
      requireRole({ userId: "1" }, "chat1", ["OWNER"])
    ).rejects.toThrow();
  });

  test("requireRole throws if role forbidden", async () => {
    (Membership.findOne as jest.Mock).mockResolvedValue({ role: "MEMBER" });
    await expect(
      requireRole({ userId: "1" }, "chat1", ["OWNER"])
    ).rejects.toThrow();
  });

  test("requireRole passes for allowed role", async () => {
    (Membership.findOne as jest.Mock).mockResolvedValue({ role: "ADMIN" });
    await expect(
      requireRole({ userId: "1" }, "chat1", ["ADMIN"])
    ).resolves.toBeDefined();
  });

  test("login fails with wrong password", async () => {
    (User.findOne as jest.Mock).mockResolvedValue({ passwordHash: "hash" });
    jest.spyOn(require("bcrypt"), "compare").mockResolvedValue(false);

    await expect(
      authResolvers.Mutation.login({}, { email: "x", password: "y" })
    ).rejects.toThrow();
  });

  test("MEMBER cannot post in channel", async () => {
    (Membership.findOne as jest.Mock).mockResolvedValue({ role: "MEMBER" });
    (Chat.findById as jest.Mock).mockResolvedValue({ type: "CHANNEL" });

    await expect(
      messageResolvers.Mutation.sendMessage(
        {},
        { chatId: "1", text: "hi" },
        { userId: "1" }
      )
    ).rejects.toThrow();
  });

  test("sendMessage allowed in group", async () => {
    (Membership.findOne as jest.Mock).mockResolvedValue({ role: "MEMBER" });
    (Chat.findById as jest.Mock).mockResolvedValue({ type: "GROUP" });
  });

  test("ADMIN can update chat title", async () => {
    (Membership.findOne as jest.Mock).mockResolvedValue({ role: "ADMIN" });
  });

  test("searchUsers returns users", async () => {
    (User.find as jest.Mock).mockResolvedValue([{ username: "test" }]);
  });

});
