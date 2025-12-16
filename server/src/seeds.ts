import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";

import { User } from "./models/User";
import { Chat } from "./models/Chat";
import { Membership } from "./models/Membership";
import { Message } from "./models/Message";
import { Post } from "./models/Post";
import { Comment } from "./models/Comment";
import { Like } from "./models/Like";

async function seed() {
  const MONGO_URI = process.env.MONGO_URI;
  if (!MONGO_URI) throw new Error("MONGO_URI is not defined");

  await mongoose.connect(MONGO_URI);
  console.log("🌱 Seeding database...");

  /* ================= CLEAR DB ================= */
  await Promise.all([
    User.deleteMany({}),
    Chat.deleteMany({}),
    Membership.deleteMany({}),
    Message.deleteMany({}),
    Post.deleteMany({}),
    Comment.deleteMany({}),
    Like.deleteMany({}),
  ]);

  /* ================= USERS ================= */
  const passwordHash = await bcrypt.hash("123456", 10);

  const users = await User.insertMany([
    { username: "ayazhan", email: "ayazhan@test.com", passwordHash },
    { username: "timur", email: "timur@test.com", passwordHash },
    { username: "meruyert", email: "meruyert@test.com", passwordHash },
    { username: "eziz", email: "eziz@test.com", passwordHash },
    { username: "azamat", email: "azamat@test.com", passwordHash },
    { username: "aidana", email: "aidana@test.com", passwordHash },
    { username: "askar", email: "askar@test.com", passwordHash },
  ]);

  /* ================= CHANNELS (у каждого свой) ================= */
  for (const user of users) {
    const channel = await Chat.create({
      type: "CHANNEL",
      title: `Канал @${user.username}`,
      ownerId: user._id,
      isPrivate: false,
    });

    await Membership.create({
      userId: user._id,
      chatId: channel._id,
      role: "OWNER",
    });

    await Message.create({
      chatId: channel._id,
      senderId: user._id,
      type: "TEXT",
      text: `Всем салем! Это мой личный канал 🇰🇿`,
    });
  }

  /* ================= GROUPS ================= */
  const group1 = await Chat.create({
    type: "GROUP",
    title: "Жизнь в Казахстане",
    ownerId: users[0]._id,
    isPrivate: false,
  });

  const group2 = await Chat.create({
    type: "GROUP",
    title: "Айти и стартапы 🇰🇿",
    ownerId: users[1]._id,
    isPrivate: false,
  });

  for (const u of users.slice(0, 5)) {
    await Membership.create({
      userId: u._id,
      chatId: group1._id,
      role: u._id.equals(users[0]._id) ? "OWNER" : "MEMBER",
    });
  }

  for (const u of users.slice(2)) {
    await Membership.create({
      userId: u._id,
      chatId: group2._id,
      role: "MEMBER",
    });
  }

  await Message.insertMany([
    {
      chatId: group1._id,
      senderId: users[0]._id,
      type: "TEXT",
      text: "Как думаете, реально ли сейчас нормально жить на среднюю зп?",
    },
    {
      chatId: group1._id,
      senderId: users[2]._id,
      type: "TEXT",
      text: "В Алматы вообще тяжело стало, аренда конская 😅",
    },
    {
      chatId: group2._id,
      senderId: users[1]._id,
      type: "TEXT",
      text: "Кто в стартапах? Как сейчас с инвестициями в КЗ?",
    },
  ]);

  /* ================= DM ================= */
  async function createDM(a: any, b: any, messages: string[]) {
    const dm = await Chat.create({
      type: "DM",
      ownerId: a._id,
      isPrivate: true,
    });

    await Membership.insertMany([
      { userId: a._id, chatId: dm._id, role: "OWNER" },
      { userId: b._id, chatId: dm._id, role: "MEMBER" },
    ]);

    for (const text of messages) {
      await Message.create({
        chatId: dm._id,
        senderId: Math.random() > 0.5 ? a._id : b._id,
        type: "TEXT",
        text,
      });
    }
  }

  await createDM(users[0], users[1], [
    "Салам, как дела?",
    "Норм, ты как?",
    "Работа, дом, всё как всегда",
  ]);

  await createDM(users[2], users[3], [
    "Ты видел цены на квартиры?",
    "Да, вообще жесть",
  ]);

  /* ================= POSTS ================= */
  const posts = await Post.insertMany([
    {
      authorId: users[0]._id,
      text: "Иногда кажется, что в Казахстане очень много возможностей, просто не все их видят.",
      likesCount: 0,
    },
    {
      authorId: users[1]._id,
      text: "Алматы прекрасен, но пробки убивают 😅",
      likesCount: 0,
    },
    {
      authorId: users[4]._id,
      text: "Кто учился за границей и вернулся — не пожалели?",
      likesCount: 0,
    },
    {
      authorId: users[6]._id,
      text: "Хочу открыть своё дело, но страшно. Есть советы?",
      likesCount: 0,
    },
  ]);

  /* ================= COMMENTS ================= */
  const comments = await Comment.insertMany([
    {
      postId: posts[0]._id,
      authorId: users[1]._id,
      text: "Согласен, многое зависит от окружения",
    },
    {
      postId: posts[0]._id,
      authorId: users[3]._id,
      text: "Главное — не ждать, что кто-то сделает за тебя",
    },
    {
      postId: posts[1]._id,
      authorId: users[2]._id,
      text: "Пробки + парковки = стресс каждый день",
    },
    {
      postId: posts[3]._id,
      authorId: users[0]._id,
      text: "Страшно всем, но если не попробовать — потом пожалеешь",
    },
  ]);

  /* ================= LIKES ================= */
  await Like.insertMany([
    { userId: users[1]._id, targetType: "POST", targetId: posts[0]._id },
    { userId: users[2]._id, targetType: "POST", targetId: posts[0]._id },
    { userId: users[3]._id, targetType: "POST", targetId: posts[1]._id },
    { userId: users[4]._id, targetType: "COMMENT", targetId: comments[0]._id },
  ]);

  await Post.findByIdAndUpdate(posts[0]._id, { likesCount: 2 });
  await Post.findByIdAndUpdate(posts[1]._id, { likesCount: 1 });

  console.log("Seed completed");
  console.log("Users:", users.map((u) => u.username).join(", "));
  console.log("Password for all users: 123456");

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed", err);
  process.exit(1);
});
