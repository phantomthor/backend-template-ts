import { FastifyInstance } from "fastify";
import { UserController } from "../controllers/user";

export default async function userRoutes(fastify: FastifyInstance) {
  // GET /api/v1/users
  fastify.get("/", UserController.getUsers);

  // GET /api/v1/users/:id
  fastify.get("/:id", UserController.getUserById);
}