import { Server, Socket } from "socket.io";
import { drizzleDb } from "../db/index.js";
import { messages } from "../db/schema.js";

export function registerSendMessage(io: Server, socket: Socket) {
  socket.on("send_message", async ({ roomId, content }: { roomId: string; content: string }) => {
    const [newMessage] = await drizzleDb
      .insert(messages)
      .values({ roomId, senderId: socket.data.userId, content })
      .returning();

    io.to(roomId).emit("receive_message", newMessage);
  });
}