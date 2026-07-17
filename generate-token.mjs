import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const token = jwt.sign(
  {
    userId: "23c0a1a5-b883-4c16-a19b-ed67e8e8f0c3",
    name: "Ami",
  },
  process.env.JWT_SECRET,
  { expiresIn: "7d" }
);

console.log(token);