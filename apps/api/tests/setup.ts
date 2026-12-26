// Runs before every test file: tests use their own database in the same local cluster.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  "postgres://localhost:54329/raidplanner_test";

process.env.NODE_ENV = "test";

process.env.JOBS_ENABLED = "0";
