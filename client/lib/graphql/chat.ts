import { gql } from "@apollo/client";

export const MY_CHATS_QUERY = gql`
  query MyChats {
    myChats {
      id
      type
      displayTitle
      createdAt

      lastMessage {
        id
        text
        createdAt
        sender {
          username
        }
      }
    }
  }
`;
