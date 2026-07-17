import { Socket } from "socket.io";
import jwt from "jsonwebtoken";

interface DecodedToken {
  userId: string;
  name: string;
}

export function authMiddleware(socket: Socket, next: (err?: Error) => void) {
  const token = socket.handshake.auth?.token;

  if (!token) {
    return next(new Error("Authentication token missing"));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as DecodedToken;
    socket.data.userId = decoded.userId;
    socket.data.name = decoded.name;
    next();
  } catch (err) {
    next(new Error("Invalid or expired token"));
  }
}