// Only fixed messages can reach the dashboard or logs. Driver errors can contain secrets.
const messages = {
  DB_CONFIG: "Set DATABASE_URL in Production and redeploy.",
  DB_URL: "Check the PostgreSQL connection string for placeholders, quotes or invalid encoding.",
  DB_AUTH: "Check the database username and URL-encoded password for this project.",
  DB_HOST: "Check the pooler hostname in DATABASE_URL.",
  DB_NETWORK: "The database is unreachable. Check the pooler host and port.",
  DB_TLS: "Database certificate verification failed. Check the hostname and trusted CA.",
  DB_SCHEMA: "Check the database name, schema and trustify_leads columns.",
  DB_ACCESS: "Check the database role’s schema and table permissions.",
  DB_BUSY: "Database connections are busy. Retry shortly.",
  DB_UNKNOWN: "The lead query failed. Check the database service logs.",
};

type Issue = keyof typeof messages;
const codes = new Map<string, Issue>([
  ["ERR_INVALID_URL", "DB_URL"], ["28P01", "DB_AUTH"], ["28000", "DB_AUTH"],
  ["ENOTFOUND", "DB_HOST"], ["EAI_AGAIN", "DB_HOST"],
  ["ECONNREFUSED", "DB_NETWORK"], ["CONNECT_TIMEOUT", "DB_NETWORK"],
  ["ETIMEDOUT", "DB_NETWORK"], ["ENETUNREACH", "DB_NETWORK"],
  ["ECONNRESET", "DB_NETWORK"], ["CONNECTION_CLOSED", "DB_NETWORK"],
  ["SELF_SIGNED_CERT_IN_CHAIN", "DB_TLS"], ["CERT_HAS_EXPIRED", "DB_TLS"],
  ["ERR_TLS_CERT_ALTNAME_INVALID", "DB_TLS"], ["UNABLE_TO_VERIFY_LEAF_SIGNATURE", "DB_TLS"],
  ["DEPTH_ZERO_SELF_SIGNED_CERT", "DB_TLS"], ["UNABLE_TO_GET_ISSUER_CERT_LOCALLY", "DB_TLS"],
  ["42P01", "DB_SCHEMA"], ["42703", "DB_SCHEMA"], ["3D000", "DB_SCHEMA"],
  ["42501", "DB_ACCESS"], ["53300", "DB_BUSY"], ["57P03", "DB_BUSY"],
]);

export function storageIssue(error: unknown, raw = process.env.DATABASE_URL) {
  const issue = (key: Issue) => key + " — " + messages[key];
  if (!raw?.trim()) return issue("DB_CONFIG");
  try {
    const url = new URL(raw.trim());
    if (!["postgres:", "postgresql:"].includes(url.protocol) || url.hash ||
        url.hostname === "pooler_host" ||
        /^\[?your[-_]([a-z]+[-_])?password\]?$/i.test(decodeURIComponent(url.password)))
      return issue("DB_URL");
  } catch {
    return issue("DB_URL");
  }
  if (error instanceof URIError) return issue("DB_URL");
  if (error instanceof Error && /tenant or user not found/i.test(error.message))
    return issue("DB_AUTH");
  const code = (error as { code?: unknown } | null)?.code;
  return issue(typeof code === "string" ? codes.get(code) ?? "DB_UNKNOWN" : "DB_UNKNOWN");
}
