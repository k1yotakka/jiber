import { gql } from "@apollo/client";

export const CHAT_MEMBERS_QUERY = gql`
  query ChatMembers($chatId: ID!) {
    chatMembers(chatId: $chatId) {
      role
      user {
        id
        username
        email
      }
    }
  }
`;

export const SET_MEMBER_ROLE_MUTATION = gql`
  mutation SetMemberRole(
    $chatId: ID!
    $userId: ID!
    $role: String!
  ) {
    setMemberRole(chatId: $chatId, userId: $userId, role: $role)
  }
`;

export const REMOVE_MEMBER_MUTATION = gql`
  mutation RemoveMember($chatId: ID!, $userId: ID!) {
    removeMember(chatId: $chatId, userId: $userId)
  }
`;

export const ADD_MEMBER_MUTATION = gql`
  mutation AddMember($chatId: ID!, $userId: ID!) {
    addMemberToChat(chatId: $chatId, userId: $userId)
  }
`;
