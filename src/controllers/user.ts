import { FastifyReply, FastifyRequest } from "fastify";

export const UserController = {
  // Get all users
  async getUsers(request: FastifyRequest, reply: FastifyReply) {
    // In a real app, you'd call a service here: const users = await userService.getAll();
    const users = [
      { id: "1", username: "jdoe", email: "john@example.com" }
    ];
    return reply.send(users);
  },

  // Get a single user by ID
  async getUserById(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    
    // Mock user lookup
    if (id !== "1") {
      return reply.status(404).send({ error: "User not found" });
    }

    return reply.send({ id: "1", username: "jdoe", email: "john@example.com" });
  }
};