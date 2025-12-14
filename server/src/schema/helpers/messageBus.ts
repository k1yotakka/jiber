import { EventEmitter } from "events";
import { Message } from "../../models/Message";

export const messageBus = new EventEmitter();

export function publishMessage(message: any) {
  messageBus.emit("MESSAGE_ADDED", message);
}

export async function* messageIterator(chatId: string) {
  const queue: any[] = [];

  const handler = (message: any) => {
    if (message.chatId.toString() === chatId) {
      queue.push(message);
    }
  };

  messageBus.on("MESSAGE_ADDED", handler);

  try {
    while (true) {
      if (queue.length > 0) {
        yield queue.shift();
      } else {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    }
  } finally {
    messageBus.off("MESSAGE_ADDED", handler);
  }
}
