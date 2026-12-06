import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { pool } from "./database.js";
import { env } from "./env.js";

const PgSession = connectPgSimple(session);

const sessionStore = new PgSession({
  pool,
  schemaName: "public",
  tableName: "user_sessions",
  createTableIfMissing: false,
  pruneSessionInterval: 15 * 60,
});

export const sessionMiddleware = session({
  name: "jb.sid",
  store: sessionStore,
  secret: env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 8 * 60 * 60 * 1000,
    path: "/",
  },
});
