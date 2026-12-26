import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/clients/postgres/schema/index.ts",
  out: "./migrations",
});
