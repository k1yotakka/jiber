import "dotenv/config";
import http from "http";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";

import { WebSocketServer } from "ws";
import { useServer } from "graphql-ws/use/ws";
import { makeExecutableSchema } from "@graphql-tools/schema";

import { typeDefs } from "./schema/typeDefs";
import { resolvers } from "./schema/resolvers";
import { buildContext } from "./schema/context";

async function main() {
  const app = express();
  const httpServer = http.createServer(app);

  const CORS_ORIGIN = process.env.CORS_ORIGIN ?? "http://localhost:3000";
  app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
  app.use(express.json());

  const schema = makeExecutableSchema({ typeDefs, resolvers });

  const wsServer = new WebSocketServer({
    server: httpServer,
    path: "/graphql",
  });

  const serverCleanup = useServer(
    {
      schema,
      context: async (ctx) => buildContext({ req: ctx.extra.request as any }),
    },
    wsServer
  );

  const apollo = new ApolloServer({
    schema,
    plugins: [
      ApolloServerPluginDrainHttpServer({ httpServer }),
      {
        async serverWillStart() {
          return {
            async drainServer() {
              await serverCleanup.dispose();
            },
          };
        },
      },
    ],
  });

  await apollo.start();

  app.use(
    "/graphql",
    expressMiddleware(apollo, {
      context: async ({ req }) => buildContext({ req }),
    })
  );

  const MONGO_URI = process.env.MONGO_URI!;
  await mongoose.connect(MONGO_URI);

  const PORT = Number(process.env.PORT ?? 4000);
  httpServer.listen(PORT, () => {
    console.log(`API ready at http://localhost:${PORT}/graphql`);
    console.log(`WS ready at ws://localhost:${PORT}/graphql`);
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
