import { Server, Socket } from "socket.io";
import { drizzleDb } from "../db/index.js";
import { messages } from "../db/schema.js";
import { and, eq } from "drizzle-orm";

export function registerEditMessage(io: Server, socket: Socket) {
  socket.on(
    "edit_message",
    async ({ messageId, roomId, content }: { messageId: string; roomId: string; content: string }) => {
      const [updated] = await drizzleDb
        .update(messages)
        .set({ content, editedAt: new Date() })
        .where(and(eq(messages.id, messageId), eq(messages.senderId, socket.data.userId)))
        .returning();

      if (!updated) {
        socket.emit("error", "Impossible de modifier ce message");
        return;
      }

      io.to(roomId).emit("message_edited", updated);
    }
  );
}