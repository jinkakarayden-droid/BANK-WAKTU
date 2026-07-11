/// <reference types="node" />

import Resend from "@auth/core/providers/resend";
import { Resend as ResendAPI } from "resend";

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
      from: "Bank Waktu <onboarding@resend.dev>",
      to: [email],
      subject: "Verifikasi email Bank Waktu",
      text: `Kode verifikasi Anda: ${token}\n\nKode berlaku 15 menit. Jangan bagikan kode ini kepada siapa pun.`,
    });

    if (error) {
      throw new Error(JSON.stringify(error));
    }
  },
});
