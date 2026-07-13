import { useAuthActions } from "@convex-dev/auth/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layout } from "../components/Layout";

type SignUpStep = "form" | { email: string };

export function SignUpPage() {
  const { signIn } = useAuthActions();
  const navigate = useNavigate();
  const [step, setStep] = useState<SignUpStep>("form");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSignUp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");

    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak cocok.");
      setIsSubmitting(false);
      return;
    }

    formData.delete("confirmPassword");

    try {
      const result = await signIn("password", formData);
      if (result.signingIn) {
        navigate("/dashboard");
        return;
      }

      setStep({ email: formData.get("email") as string });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Pendaftaran gagal. Periksa data yang Anda masukkan.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === "form") return;

    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    formData.set("email", step.email);

    try {
      await signIn("password", formData);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Kode verifikasi tidak valid. Coba lagi.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (step !== "form") {
    return (
      <Layout>
        <div className="wrap">
          <div className="card auth-card">
            <div className="eyebrow">Verifikasi</div>
            <h1>Cek email Anda</h1>
            <p className="tagline">
              Kode OTP telah dikirim ke <strong>{step.email}</strong>. Masukkan
              kode 8 digit untuk menyelesaikan pendaftaran.
            </p>
            <form className="auth-form" onSubmit={handleVerify} autoComplete="off">
              <input type="hidden" name="flow" value="email-verification" />
              <label>
                Kode OTP
                <input
                  name="code"
                  type="text"
                  placeholder="12345678"
                  required
                  readOnly
                  onFocus={(e) => e.currentTarget.removeAttribute("readOnly")}
                  autoComplete="one-time-code"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  inputMode="numeric"
                  pattern="[0-9]{8}"
                  maxLength={8}
                />
              </label>
              {error ? <p className="form-error">{error}</p> : null}
              <button
                type="submit"
                className="btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Memverifikasi..." : "Verifikasi & Masuk"}
              </button>
            </form>
            <p className="auth-note">
              <button
                type="button"
                className="nav-button"
                onClick={() => {
                  setStep("form");
                  setError(null);
                }}
              >
                Kembali ke formulir pendaftaran
              </button>
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="wrap">
        <div className="card auth-card">
          <div className="eyebrow">Daftar</div>
          <h1>Buat akun</h1>
          <p className="tagline">Mulai kelola bank waktu bebas Anda.</p>
          <form className="auth-form" onSubmit={handleSignUp}>
            <input type="hidden" name="flow" value="signUp" />
            <label>
              Nama
              <input
                name="name"
                type="text"
                placeholder="Nama lengkap"
                required
                autoComplete="name"
              />
            </label>
            <label>
              Email
              <input
                name="email"
                type="email"
                placeholder="email@contoh.com"
                required
                autoComplete="email"
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                placeholder="Minimal 8 karakter"
                required
                autoComplete="new-password"
                minLength={8}
              />
            </label>
            <label>
              Konfirmasi Password
              <input
                name="confirmPassword"
                type="password"
                placeholder="Ulangi password"
                required
                autoComplete="new-password"
                minLength={8}
              />
            </label>
            {error ? <p className="form-error">{error}</p> : null}
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? "Memproses..." : "Daftar"}
            </button>
          </form>
          <p className="auth-note">
            Sudah punya akun? <Link to="/login">Login di sini</Link>
          </p>
        </div>
      </div>
    </Layout>
  );
}
