import { createServer } from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import { authMiddleware } from "./middleware/auth.js";
import { registerJoinRoom } from "./handlers/joinRoom.js";
import { registerSendMessage } from "./handlers/sendMessage.js";
import { registerTyping } from "./handlers/typing.js";
import { registerEditMessage } from "./handlers/editMessage.js";
import { registerDeleteMessage } from "./handlers/deleteMessage.js";

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  },
});

io.use(authMiddleware);

io.on("connection", (socket) => {
  console.log(`User connected: ${socket.data.userId}`);

  registerJoinRoom(io, socket);
  registerEditMessage(io, socket);
  registerDeleteMessage(io, socket);
  registerSendMessage(io, socket);
  registerTyping(io, socket);

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.data.userId}`);
  });
});

const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => {
  console.log(`Socket server running on port ${PORT}`);
});
