process.env.JWT_SECRET = "test_secret";

import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import express from "express";
import http from "http";

import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { makeExecutableSchema } from "@graphql-tools/schema";

import { typeDefs } from "../../schema/typeDefs";
import { resolvers } from "../../schema/resolvers";
import { buildContext } from "../../schema/context";

let mongo: MongoMemoryServer;
let server: http.Server;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());

  const app = express();
  app.use(express.json());

  const schema = makeExecutableSchema({ typeDefs, resolvers });
  const apollo = new ApolloServer({ schema });
  await apollo.start();

  app.use(
    "/graphql",
    expressMiddleware(apollo, {
        context: async ({ req }) => buildContext({ req }),
    })
  );

  server = app.listen(0);
  
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
  if (server) {
    server.close();
  }
});

it("registers and logs in user", async () => {
  const register = `
    mutation {
      register(username: "test", email: "test@test.com", password: "123456") {
        token
        user { id username }
      }
    }
  `;

  const res = await request(server)
    .post("/graphql")
    .send({ query: register });

  expect(res.body.errors).toBeUndefined();
  expect(res.body.data).not.toBeNull();
  expect(res.body.data.register.token).toBeDefined();
});

