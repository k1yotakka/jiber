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
  if (!MONGO_URI) {
    throw new Error("MONGO_URI is not defined");
  }

  await mongoose.connect(MONGO_URI);

  console.log("Seeding database...");

  // ===== CLEAR DB =====
  await Promise.all([
    User.deleteMany({}),
    Chat.deleteMany({}),
    Membership.deleteMany({}),
    Message.deleteMany({}),
    Post.deleteMany({}),
    Comment.deleteMany({}),
    Like.deleteMany({}),
  ]);

  // ===== USERS =====
  const passwordHash = await bcrypt.hash("123456", 10);

  const users = await User.insertMany([
    { username: "ayazhan", email: "ayazhan@test.com", passwordHash },
    { username: "timur", email: "timur@test.com", passwordHash },
    { username: "meruyert", email: "meruyert@test.com", passwordHash },
    { username: "eziz", email: "eziz@test.com", passwordHash },
    { username: "azamat", email: "azamat@test.com", passwordHash },
  ]);

  const [ayazhan, timur, meruyert, eziz, azamat] = users;

  // ===== GROUP CHAT =====
  const group = await Chat.create({
    type: "GROUP",
    title: "Seed Group",
    ownerId: ayazhan._id,
    isPrivate: false,
  });

  await Membership.insertMany([
    { userId: ayazhan._id, chatId: group._id, role: "OWNER" },
    { userId: timur._id, chatId: group._id, role: "ADMIN" },
    { userId: meruyert._id, chatId: group._id, role: "MEMBER" },
  ]);

  // ===== CHANNEL =====
  const channel = await Chat.create({
    type: "CHANNEL",
    title: "Seed Channel",
    ownerId: timur._id,
    isPrivate: false,
  });

  await Membership.insertMany([
    { userId: timur._id, chatId: channel._id, role: "OWNER" },
    { userId: ayazhan._id, chatId: channel._id, role: "ADMIN" },
    { userId: eziz._id, chatId: channel._id, role: "MEMBER" },
  ]);

  // ===== MESSAGES =====
  await Message.insertMany([
    {
      chatId: group._id,
      senderId: ayazhan._id,
      type: "TEXT",
      text: "Welcome to the group!",
    },
    {
      chatId: group._id,
      senderId: timur._id,
      type: "TEXT",
      text: "Hello everyone",
    },
    {
      chatId: channel._id,
      senderId: timur._id,
      type: "TEXT",
      text: "First channel announcement",
    },
  ]);

  // ===== POSTS =====
  const posts = await Post.insertMany([
    {
      authorId: ayazhan._id,
      text: "Hello Jiber, This is my first post!",
      likesCount: 0,
    },
    {
      authorId: timur._id,
      text: "Working on Jiber backend",
      likesCount: 0,
    },
    {
      authorId: meruyert._id,
      text: "Nice to see posts here",
      likesCount: 0,
    },
  ]);

  const [post1, post2, post3] = posts;

  // ===== COMMENTS =====
  const comments = await Comment.insertMany([
    {
      postId: post1._id,
      authorId: timur._id,
      text: "Welcome!",
    },
    {
      postId: post1._id,
      authorId: eziz._id,
      text: "Nice post",
    },
    {
      postId: post2._id,
      authorId: ayazhan._id,
      text: "Backend looks solid",
    },
  ]);

  // ===== LIKES =====
  await Like.insertMany([
    { userId: timur._id, targetType: "POST", targetId: post1._id },
    { userId: eziz._id, targetType: "POST", targetId: post1._id },
    { userId: ayazhan._id, targetType: "POST", targetId: post2._id },
    { userId: meruyert._id, targetType: "COMMENT", targetId: comments[0]._id },
  ]);

  // update likesCount manually
  await Post.findByIdAndUpdate(post1._id, { likesCount: 2 });
  await Post.findByIdAndUpdate(post2._id, { likesCount: 1 });

  console.log("Seed completed successfully");

  console.log("Users:");
  console.log("ayazhan / timur / meruyert / eziz / azamat");
  console.log("Password for all users: 123456");

  console.log("Group:", group.title);
  console.log("Channel:", channel.title);
  console.log("Posts:", posts.length);
  console.log("Comments:", comments.length);

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed", err);
  process.exit(1);
});
