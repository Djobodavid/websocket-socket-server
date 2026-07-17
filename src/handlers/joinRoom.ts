import { Server, Socket } from "socket.io";
import { drizzleDb } from "../db/index.js";
import { roomMembers } from "../db/schema.js";
import { and, eq } from "drizzle-orm";

export function registerJoinRoom(io: Server, socket: Socket) {
  socket.on("join_room", async (roomId: string) => {
    const membership = await drizzleDb.query.roomMembers.findFirst({
      where: and(eq(roomMembers.roomId, roomId), eq(roomMembers.userId, socket.data.userId)),
    });

    if (!membership) {
      socket.emit("error", "Vous n'êtes pas membre de cette room");
      return;
    }

    socket.join(roomId);
    socket.emit("room_joined", roomId);
  });
}