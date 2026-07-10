import { useAuthActions } from "@convex-dev/auth/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layout } from "../components/Layout";

export function SignUpPage() {
  const { signIn } = useAuthActions();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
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
      await signIn("password", formData);
      navigate("/dashboard");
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

  return (
    <Layout>
      <div className="wrap">
        <div className="card auth-card">
          <div className="eyebrow">Daftar</div>
          <h1>Buat akun</h1>
          <p className="tagline">Mulai kelola bank waktu bebas Anda.</p>
          <form className="auth-form" onSubmit={handleSubmit}>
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
