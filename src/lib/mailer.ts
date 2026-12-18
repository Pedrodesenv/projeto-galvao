import "server-only";
import nodemailer from "nodemailer";

/**
 * Envio de e-mail por SMTP (ex.: a caixa de e-mail do domínio na Hostinger).
 * Variáveis no .env: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS e MAIL_FROM.
 * Sem SMTP configurado (desenvolvimento), o e-mail não é enviado: o conteúdo aparece no terminal do servidor.
 */
const configured = () => !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

let transport: nodemailer.Transporter | null = null;
function getTransport() {
  if (!transport) {
    const port = Number(process.env.SMTP_PORT || 465);
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transport;
}

export async function sendMail({ to, subject, html, text }: { to: string; subject: string; html: string; text: string }) {
  if (!configured()) {
    console.warn(`[e-mail não enviado: SMTP não configurado]\nPara: ${to}\nAssunto: ${subject}\n${text}\n`);
    return;
  }
  await getTransport().sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, html, text });
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** E-mail de redefinição de senha, no visual do Conexão GA. */
export function resetPasswordEmail(name: string, url: string) {
  const first = name.split(" ")[0] || "";
  const text = `Olá, ${first}.\n\nRecebemos um pedido para redefinir a sua senha do Conexão GA. Abra o link abaixo para criar uma nova senha (vale por 1 hora):\n\n${url}\n\nSe você não pediu, ignore este e-mail: sua senha continua a mesma.\n\nGalvão Amorim Construtora`;
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#F8F6F0;font-family:Arial,Helvetica,sans-serif;color:#1F1F1E">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F8F6F0;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#FFFFFF;border:1px solid #E6E1D6">
<tr><td style="background:#121211;padding:22px 28px;color:#F8F6F0;font-size:11px;letter-spacing:.3em">CONEXÃO GA · GALVÃO AMORIM</td></tr>
<tr><td style="padding:32px 28px">
<h1 style="margin:0 0 14px;font-size:22px;font-weight:600">Redefinir sua senha</h1>
<p style="margin:0 0 14px;font-size:15px;line-height:1.6">Olá, ${esc(first)}. Recebemos um pedido para redefinir a sua senha do Conexão GA.</p>
<p style="margin:0 0 24px;font-size:15px;line-height:1.6">O link vale por 1 hora.</p>
<a href="${esc(url)}" style="display:inline-block;background:#1F1F1E;color:#F8F6F0;text-decoration:none;padding:14px 24px;font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase">Criar nova senha</a>
<p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#6B6862">Se você não pediu, ignore este e-mail: sua senha continua a mesma.</p>
</td></tr></table></td></tr></table></body></html>`;
  return { subject: "Redefinir sua senha · Conexão GA", html, text };
}
