import { gql } from "graphql-tag";

export const typeDefs = gql`
  type Query {
    health: String!
  }

  type Mutation {
    _empty: String
  }

  type Subscription {
    _empty: String
  }

  # =====================
  # AUTH
  # =====================

  type User {
    id: ID!
    username: String!
    email: String!
    avatar: String
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  extend type Query {
    me: User
    myProfile: User
    searchUsers(query: String!): [User!]!
  }

  extend type Mutation {
    register(username: String!, email: String!, password: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!

    updateProfile(username: String, avatar: String): User!
    changePassword(oldPassword: String!, newPassword: String!): Boolean!
  }

  # =====================
  # CHAT / MESSAGES
  # =====================

  type Chat {
    id: ID!
    type: String!
    title: String
    displayTitle: String!
    ownerId: ID!
    isPrivate: Boolean!
    createdAt: String!
    lastMessage: Message
  }

  type ChatMember {
    user: User!
    role: String!
  }


  type Message {
    id: ID!
    chatId: ID!
    sender: User!
    type: String!
    text: String
    imageUrl: String
    createdAt: String!
  }

  extend type Query {
    myChats: [Chat!]!
    chat(id: ID!): Chat
    messages(chatId: ID!, limit: Int = 50): [Message!]!
    chatMembers(chatId: ID!): [ChatMember!]!
  }

  extend type Mutation {
    createChat(type: String!, title: String, memberIds: [ID!]!): Chat!

    sendMessage(chatId: ID!, text: String, imageUrl: String): Message!

    joinChat(chatId: ID!): Boolean!
    leaveChat(chatId: ID!): Boolean!

    updateChatTitle(chatId: ID!, title: String!): Chat!

    setMemberRole(chatId: ID!, userId: ID!, role: String!): Boolean!
    addMemberToChat(chatId: ID!, userId: ID!): Boolean!
    removeMember(chatId: ID!, userId: ID!): Boolean!
  }

  extend type Subscription {
    messageAdded(chatId: ID!): Message!
  }


  # =====================
  # POSTS / COMMENTS / LIKES
  # =====================

  type Post {
    id: ID!
    author: User!
    authorId: ID!
    text: String!
    imageUrl: String
    likesCount: Int!
    createdAt: String!
    updatedAt: String!
  }

  type Comment {
    id: ID!
    postId: ID!
    author: User!
    authorId: ID!
    text: String!
    createdAt: String!
  }

  extend type Query {
    feed(limit: Int = 20, offset: Int = 0): [Post!]!
    post(id: ID!): Post
    myPosts: [Post!]!
    comments(postId: ID!): [Comment!]!
  }

  extend type Mutation {
    createPost(text: String!, imageUrl: String): Post!
    updatePost(postId: ID!, text: String!): Post!
    deletePost(postId: ID!): Boolean!

    addComment(postId: ID!, text: String!): Comment!
    deleteComment(commentId: ID!): Boolean!

    toggleLike(targetType: String!, targetId: ID!): Boolean!
  }

  # =====================
  # TEMP TEST (МОЖНО УДАЛИТЬ ПОЗЖЕ)
  # =====================

  type MessageEvent {
    chatId: ID!
    text: String!
    createdAt: String!
  }

  extend type Mutation {
    sendTestMessage(chatId: ID!, text: String!): Boolean!
  }

  extend type Subscription {
    testMessageAdded(chatId: ID!): MessageEvent!
  }
`;
