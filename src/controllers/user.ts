import { FastifyReply, FastifyRequest } from "fastify";
import { db } from "../db";
import { user } from "../db/schema";
import { eq } from "drizzle-orm";

export const UserController = {
  // Get all users
  async getUsers(request: FastifyRequest, reply: FastifyReply) {
    try {
      const users = await db.select().from(user);
      return reply.send(users);
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch users" });
    }
  },

  // Get a single user by ID
  async getUserById(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    
    try {
      const [foundUser] = await db.select().from(user).where(eq(user.id, id)).limit(1);
      
      if (!foundUser) {
        return reply.status(404).send({ error: "User not found" });
      }

      return reply.send(foundUser);
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send({ error: "Failed to fetch user" });
    }
  }
};