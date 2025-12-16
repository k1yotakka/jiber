import { gql } from "@apollo/client";

export const MESSAGES_QUERY = gql`
  query Messages($chatId: ID!) {
    messages(chatId: $chatId) {
      id
      text
      imageUrl
      createdAt
      sender {
        id
        username
        avatar
      }
    }
  }
`;

export const SEND_MESSAGE_MUTATION = gql`
  mutation SendMessage(
    $chatId: ID!
    $text: String
    $imageUrl: String
  ) {
    sendMessage(chatId: $chatId, text: $text, imageUrl: $imageUrl) {
      id
    }
  }
`;

export const MESSAGE_ADDED_SUBSCRIPTION = gql`
  subscription MessageAdded($chatId: ID!) {
    messageAdded(chatId: $chatId) {
      id
      text
      imageUrl
      createdAt
      sender {
        id
        username
        avatar
      }
    }
  }
`;
