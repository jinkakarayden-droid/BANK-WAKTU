import { useAuthActions } from "@convex-dev/auth/react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layout } from "../components/Layout";

type SignUpStep = "form" | { email: string };

export function SignUpPage() {
  const { signIn } = useAuthActions();
  const navigate = useNavigate();
  const [step, setStep] = useState<SignUpStep>("form");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const otpInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step === "form") {
      setOtpCode("");
      return;
    }

    setOtpCode("");

    function clearAutofill() {
      const input = otpInputRef.current;
      if (!input) return;

      const value = input.value;
      if (value && !/^\d{0,8}$/.test(value)) {
        input.value = "";
        setOtpCode("");
      }
    }

    const timeoutIds = [0, 50, 150, 300].map((delay) =>
      window.setTimeout(clearAutofill, delay),
    );

    return () => {
      timeoutIds.forEach(window.clearTimeout);
    };
  }, [step]);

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

    const formData = new FormData();
    formData.set("flow", "email-verification");
    formData.set("email", step.email);
    formData.set("code", otpCode);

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
            <form
              key="verify-otp"
              className="auth-form"
              onSubmit={handleVerify}
              autoComplete="off"
            >
              <input type="hidden" name="flow" value="email-verification" />
              <div
                className="auth-autofill-decoy"
                aria-hidden="true"
                tabIndex={-1}
              >
                <input type="text" name="name" autoComplete="name" />
                <input type="email" name="email" autoComplete="email" />
              </div>
              <label>
                Kode OTP
                <input
                  ref={otpInputRef}
                  id="signup-otp-code"
                  type="text"
                  value={otpCode}
                  onChange={(event) => {
                    setOtpCode(
                      event.target.value.replace(/\D/g, "").slice(0, 8),
                    );
                  }}
                  placeholder="12345678"
                  required
                  readOnly
                  onFocus={(event) =>
                    event.currentTarget.removeAttribute("readOnly")
                  }
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  inputMode="numeric"
                  pattern="[0-9]{8}"
                  maxLength={8}
                  data-lpignore="true"
                  data-1p-ignore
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
                  setOtpCode("");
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
