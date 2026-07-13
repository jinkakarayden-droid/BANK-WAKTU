/// <reference types="node" />

import Resend from "@auth/core/providers/resend";
import { Resend as ResendAPI } from "resend";

const FROM_EMAIL = "Bank Waktu <noreply@aftech.site>";
const REPLY_TO_EMAIL = "support@aftech.site";

function generateOtpCode(): string {
  const digits = "0123456789";
  let token = "";
  for (let i = 0; i < 8; i++) {
    const array = new Uint8Array(1);
    crypto.getRandomValues(array);
    token += digits[array[0] % 10];
  }
  return token;
}

function buildOtpEmailHtml(token: string): string {
  return `
<!DOCTYPE html>
<html lang="id">
  <body style="margin:0;padding:0;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f4f5;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:480px;background:#ffffff;border-radius:12px;padding:32px 28px;">
            <tr>
              <td>
                <p style="margin:0 0 8px;font-size:13px;color:#71717a;letter-spacing:0.04em;text-transform:uppercase;">Bank Waktu</p>
                <h1 style="margin:0 0 16px;font-size:24px;line-height:1.3;color:#18181b;">Verifikasi email Anda</h1>
                <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#3f3f46;">
                  Gunakan kode berikut untuk menyelesaikan pendaftaran di Bank Waktu.
                </p>
                <p style="margin:0 0 24px;padding:16px 20px;background:#f4f4f5;border-radius:8px;font-size:32px;font-weight:700;letter-spacing:6px;text-align:center;color:#18181b;">
                  ${token}
                </p>
                <p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#52525b;">
                  Kode berlaku <strong>15 menit</strong>. Jangan bagikan kode ini kepada siapa pun.
                </p>
                <p style="margin:24px 0 0;padding-top:20px;border-top:1px solid #e4e4e7;font-size:12px;line-height:1.6;color:#a1a1aa;">
                  Email ini dikirim otomatis oleh Bank Waktu (aftech.site).
                  Jika Anda tidak mendaftar, abaikan email ini.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();
}

export const ResendOTP = Resend({
  id: "resend-otp",
  apiKey: process.env.AUTH_RESEND_KEY,
  maxAge: 60 * 15,
  async generateVerificationToken() {
    return generateOtpCode();
  },
  async sendVerificationRequest({ identifier: email, provider, token }) {
    const resend = new ResendAPI(provider.apiKey);
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      replyTo: REPLY_TO_EMAIL,
      to: [email],
      subject: "Kode verifikasi Bank Waktu",
      html: buildOtpEmailHtml(token),
      text: [
        "Verifikasi email Bank Waktu",
        "",
        `Kode verifikasi Anda: ${token}`,
        "",
        "Kode berlaku 15 menit. Jangan bagikan kode ini kepada siapa pun.",
        "",
        "Jika Anda tidak mendaftar di Bank Waktu, abaikan email ini.",
      ].join("\n"),
    });

    if (error) {
      throw new Error(JSON.stringify(error));
    }
  },
});
