"use client";

import { gql, useMutation } from "@apollo/client";
import { useState } from "react";

const SEND = gql`
  mutation Send($chatId: ID!, $text: String!) {
    sendTestMessage(chatId: $chatId, text: $text)
  }
`;

export default function Home() {
  const [text, setText] = useState("hello");
  const [send, { loading, error }] = useMutation(SEND);

  return (
    <div style={{ padding: 40 }}>
      <div>Text state: "{text}"</div>

      <button
        type="button"
        style={{ padding: 20, background: "red", color: "white" }}
        onClick={async () => {
          console.log("CLICK START");
          alert("ALERT");

          console.log("TEXT =", text);
          console.log("SEND FN =", send);

          try {
            const res = await send({
              variables: { chatId: "demo", text },
            });
            console.log("MUTATION RESULT", res);
          } catch (e) {
            console.error("MUTATION ERROR", e);
          }

          console.log("CLICK END");
        }}
      >
        SEND
      </button>

      <div>
        {loading && "Loading..."}
        {error && error.message}
      </div>
    </div>
  );
}
