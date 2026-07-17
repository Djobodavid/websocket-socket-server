import { Server, Socket } from "socket.io";

export function registerTyping(io: Server, socket: Socket) {
  socket.on("typing", (roomId: string) => {
    socket.to(roomId).emit("user_typing", { userId: socket.data.userId, roomId });
  });
}