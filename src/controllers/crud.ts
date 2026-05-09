import { FastifyReply, FastifyRequest } from "fastify";
import { db } from "../db";
import * as schema from "../db/schema";
import { TableName, tables } from "../db/tables";
import { eq, sql } from "drizzle-orm";

export const CrudController = {
	async list(request: FastifyRequest, reply: FastifyReply) {
		const { table } = request.params as { table: string };
		const { page = 1, limit = 10, include, sort, order = "asc" } = request.query as any;

		if (!tables[table as TableName]) {
			return reply.status(400).send({ error: `Table ${table} not found` });
		}

		const offset = (Number(page) - 1) * Number(limit);
		const tableName = table as TableName;
		
		// Map table name to schema key (e.g. 'users' -> 'user')
		// In our schema they are exported as user, session, etc.
		const schemaKeyMap: Record<string, string> = {
			users: "user",
			sessions: "session",
			accounts: "account",
			verifications: "verification"
		};

		const schemaKey = schemaKeyMap[tableName];

		try {
			const queryOptions: any = {
				limit: Number(limit),
				offset: Number(offset),
			};

			if (include) {
				const withObj: any = {};
				const relations = include.split(",");
				relations.forEach((rel: string) => {
					withObj[rel.trim()] = true;
				});
				queryOptions.with = withObj;
			}

			// We need to use the query API which uses the schema keys
			const results = await (db.query as any)[schemaKey].findMany(queryOptions);
			
			// Get total count
			const tableObj = tables[tableName];
			const [countResult] = await db.select({ count: sql`count(*)` }).from(tableObj);
			const total = Number(countResult.count);

			return reply.send({
				data: results,
				pagination: {
					total,
					page: Number(page),
					limit: Number(limit),
					totalPages: Math.ceil(total / Number(limit))
				}
			});
		} catch (err) {
			request.log.error(err);
			return reply.status(500).send({ error: "Failed to fetch data" });
		}
	},

	async getById(request: FastifyRequest, reply: FastifyReply) {
		const { table, id } = request.params as { table: string; id: string };
		const { include } = request.query as any;

		if (!tables[table as TableName]) {
			return reply.status(400).send({ error: `Table ${table} not found` });
		}

		const schemaKeyMap: Record<string, string> = {
			users: "user",
			sessions: "session",
			accounts: "account",
			verifications: "verification"
		};

		const schemaKey = schemaKeyMap[table];

		try {
			const queryOptions: any = {
				where: (t: any, { eq }: any) => eq(t.id, id),
			};

			if (include) {
				const withObj: any = {};
				const relations = include.split(",");
				relations.forEach((rel: string) => {
					withObj[rel.trim()] = true;
				});
				queryOptions.with = withObj;
			}

			const result = await (db.query as any)[schemaKey].findFirst(queryOptions);

			if (!result) {
				return reply.status(404).send({ error: "Record not found" });
			}

			return reply.send(result);
		} catch (err) {
			request.log.error(err);
			return reply.status(500).send({ error: "Failed to fetch record" });
		}
	},

	async create(request: FastifyRequest, reply: FastifyReply) {
		const { table } = request.params as { table: string };
		const body = request.body as any;

		if (!tables[table as TableName]) {
			return reply.status(400).send({ error: `Table ${table} not found` });
		}

		try {
			const tableObj = tables[table as TableName];
			const [result] = await db.insert(tableObj).values(body).returning();
			return reply.status(201).send(result);
		} catch (err) {
			request.log.error(err);
			return reply.status(500).send({ error: "Failed to create record" });
		}
	},

	async update(request: FastifyRequest, reply: FastifyReply) {
		const { table, id } = request.params as { table: string; id: string };
		const body = request.body as any;

		if (!tables[table as TableName]) {
			return reply.status(400).send({ error: `Table ${table} not found` });
		}

		try {
			const tableObj = tables[table as TableName];
			const [result] = await db
				.update(tableObj)
				.set({ ...body, updatedAt: new Date() })
				.where(eq((tableObj as any).id, id))
				.returning();

			if (!result) {
				return reply.status(404).send({ error: "Record not found" });
			}

			return reply.send(result);
		} catch (err) {
			request.log.error(err);
			return reply.status(500).send({ error: "Failed to update record" });
		}
	},

	async delete(request: FastifyRequest, reply: FastifyReply) {
		const { table, id } = request.params as { table: string; id: string };

		if (!tables[table as TableName]) {
			return reply.status(400).send({ error: `Table ${table} not found` });
		}

		try {
			const tableObj = tables[table as TableName];
			const [result] = await db
				.delete(tableObj)
				.where(eq((tableObj as any).id, id))
				.returning();

			if (!result) {
				return reply.status(404).send({ error: "Record not found" });
			}

			return reply.send({ message: "Record deleted successfully", deleted: result });
		} catch (err) {
			request.log.error(err);
			return reply.status(500).send({ error: "Failed to delete record" });
		}
	},
};
