import { Server, Socket } from "socket.io";
import { drizzleDb } from "../db/index.js";
import { messages } from "../db/schema.js";
import { and, eq } from "drizzle-orm";

export function registerDeleteMessage(io: Server, socket: Socket) {
  socket.on(
    "delete_message",
    async ({ messageId, roomId }: { messageId: string; roomId: string }) => {
      const [updated] = await drizzleDb
        .update(messages)
        .set({ deletedAt: new Date(), content: "" })
        .where(and(eq(messages.id, messageId), eq(messages.senderId, socket.data.userId)))
        .returning();

      if (!updated) {
        socket.emit("error", "Impossible de supprimer ce message");
        return;
      }

      io.to(roomId).emit("message_deleted", { id: messageId, roomId });
    }
  );
}