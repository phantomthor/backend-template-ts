import * as schema from "./schema";

export const tables = {
	users: schema.user,
	sessions: schema.session,
	accounts: schema.account,
	verifications: schema.verification,
};

export type TableName = keyof typeof tables;
