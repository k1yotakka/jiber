"use client";

import {
  ApolloClient,
  InMemoryCache,
  HttpLink,
  split,
} from "@apollo/client";
import { GraphQLWsLink } from "@apollo/client/link/subscriptions";
import { createClient } from "graphql-ws";
import { getMainDefinition } from "@apollo/client/utilities";
import { setContext } from "@apollo/client/link/context";

import { useAuthStore } from "./store/auth";

const httpUrl =
  process.env.NEXT_PUBLIC_GRAPHQL_HTTP ??
  "http://localhost:4000/graphql";

const wsUrl =
  process.env.NEXT_PUBLIC_GRAPHQL_WS ??
  "ws://localhost:4000/graphql";

const httpLink = new HttpLink({
  uri: httpUrl,
});

const authLink = setContext((_, { headers }) => {
  const token = useAuthStore.getState().token;

  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : "",
    },
  };
});

const wsLink =
  typeof window !== "undefined"
    ? new GraphQLWsLink(
        createClient({
          url: wsUrl,
          connectionParams: () => {
            const token = useAuthStore.getState().token;
            return {
              authorization: token ? `Bearer ${token}` : "",
            };
          },
        })
      )
    : null;

const splitLink =
  typeof window !== "undefined" && wsLink
    ? split(
        ({ query }) => {
          const def = getMainDefinition(query);
          return (
            def.kind === "OperationDefinition" &&
            def.operation === "subscription"
          );
        },
        wsLink,
        authLink.concat(httpLink)
      )
    : authLink.concat(httpLink);


export const apolloClient = new ApolloClient({
  link: splitLink,
  cache: new InMemoryCache(),
});
