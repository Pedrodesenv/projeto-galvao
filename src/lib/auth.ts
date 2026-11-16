import "server-only";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { pool } from "./db";

export const auth = betterAuth({
  database: pool,
  emailAndPassword: {
    enabled: true,
    // Ninguém se cadastra sozinho: contas são criadas pela equipe (script ou painel admin).
    disableSignUp: true,
    minPasswordLength: 8,
  },
  session: { expiresIn: 60 * 60 * 24 * 7 }, // 7 dias
  plugins: [nextCookies()], // precisa ser o último
});
