import { gql } from "@apollo/client";

/* =====================
   QUERIES
===================== */

export const MY_PROFILE_QUERY = gql`
  query MyProfile {
    myProfile {
      id
      username
      email
      avatar
    }
    myPosts {
      id
      text
      likesCount
      createdAt
    }
  }
`;

/* =====================
   MUTATIONS
===================== */

export const UPDATE_PROFILE_MUTATION = gql`
  mutation UpdateProfile($username: String, $avatar: String) {
    updateProfile(username: $username, avatar: $avatar) {
      id
      username
      email
      avatar
    }
  }
`;

export const CHANGE_PASSWORD_MUTATION = gql`
  mutation ChangePassword(
    $oldPassword: String!
    $newPassword: String!
  ) {
    changePassword(
      oldPassword: $oldPassword
      newPassword: $newPassword
    )
  }
`;
