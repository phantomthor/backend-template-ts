import { FastifyInstance } from "fastify";
import { CrudController } from "../controllers/crud";

export default async function crudRoutes(fastify: FastifyInstance) {
	// List and Search
	fastify.get("/:table", CrudController.list);

	// Get by ID
	fastify.get("/:table/:id", CrudController.getById);

	// Create
	fastify.post("/:table", CrudController.create);

	// Update
	fastify.patch("/:table/:id", CrudController.update);

	// Delete
	fastify.delete("/:table/:id", CrudController.delete);
}
