import { gql } from "@apollo/client";

export const FEED_QUERY = gql`
  query Feed {
    feed {
      id
      authorId
      text
      imageUrl
      likesCount
      createdAt
      author {
        id
        username
        avatar
      }
    }
  }
`;

export const CREATE_POST_MUTATION = gql`
  mutation CreatePost($text: String!, $imageUrl: String) {
    createPost(text: $text, imageUrl: $imageUrl) {
      id
    }
  }
`;

export const DELETE_POST_MUTATION = gql`
  mutation DeletePost($postId: ID!) {
    deletePost(postId: $postId)
  }
`;

export const TOGGLE_LIKE_MUTATION = gql`
  mutation ToggleLike($targetId: ID!) {
    toggleLike(targetType: "POST", targetId: $targetId)
  }
`;
