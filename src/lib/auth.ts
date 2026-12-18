import "server-only";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { pool } from "./db";
import { resetPasswordEmail, sendMail } from "./mailer";

export const auth = betterAuth({
  database: pool,
  emailAndPassword: {
    enabled: true,
    // Ninguém se cadastra sozinho: contas são criadas pela equipe (script ou painel admin).
    disableSignUp: true,
    minPasswordLength: 8,
    // "Esqueci minha senha": link por e-mail, válido por 1 hora. Ao redefinir, as sessões abertas caem.
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      const mail = resetPasswordEmail(user.name, url);
      await sendMail({ to: user.email, ...mail });
    },
    onPasswordReset: async ({ user }) => {
      // Quem redefiniu pelo e-mail já escolheu a própria senha: não precisa trocar de novo.
      await pool.query(`update profiles set must_change_password = false where id = $1`, [user.id]);
    },
  },
  session: { expiresIn: 60 * 60 * 24 * 7 }, // 7 dias
  plugins: [nextCookies()], // precisa ser o último
});
