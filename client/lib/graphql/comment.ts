import { gql } from "@apollo/client";

export const COMMENTS_QUERY = gql`
  query Comments($postId: ID!) {
    comments(postId: $postId) {
      id
      authorId
      author {
        id
        username
      }
      text
      createdAt
    }
  }
`;

export const ADD_COMMENT_MUTATION = gql`
  mutation AddComment($postId: ID!, $text: String!) {
    addComment(postId: $postId, text: $text) {
      id
      authorId
      text
      createdAt
    }
  }
`;

export const DELETE_COMMENT_MUTATION = gql`
  mutation DeleteComment($commentId: ID!) {
    deleteComment(commentId: $commentId)
  }
`;
