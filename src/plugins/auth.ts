import { FastifyInstance, FastifyPluginAsync, FastifyRequest } from "fastify";
import fp from "fastify-plugin";
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";

const authPlugin: FastifyPluginAsync = async (fastify: FastifyInstance) => {
	// Better Auth handler
	fastify.all("/api/auth/*", async (request, reply) => {
		const authRequest = new Request(
			`${request.protocol}://${request.hostname}${request.url}`,
			{
				method: request.method,
				headers: fromNodeHeaders(request.headers),
				body: request.body ? JSON.stringify(request.body) : undefined,
			}
		);

		const response = await auth.handler(authRequest);

		reply.status(response.status);
		response.headers.forEach((value, key) => {
			reply.header(key, value);
		});

		return reply.send(await response.text());
	});

	// Session decoration
	fastify.decorateRequest("user", null);
	fastify.decorateRequest("session", null);

	fastify.addHook("preHandler", async (request: FastifyRequest) => {
		const session = await auth.api.getSession({
			headers: fromNodeHeaders(request.headers),
		});

		if (session) {
			request.user = session.user;
			request.session = session.session;
		}
	});
};

export default fp(authPlugin);

declare module "fastify" {
	interface FastifyRequest {
		user: typeof auth.$Infer.Session.user | null;
		session: typeof auth.$Infer.Session.session | null;
	}
}
