import { useAuthActions } from "@convex-dev/auth/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layout } from "../components/Layout";

export function LoginPage() {
  const { signIn } = useAuthActions();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    try {
      await signIn("password", formData);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Login gagal. Periksa email dan password Anda.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Layout>
      <div className="wrap">
        <div className="card auth-card">
          <div className="eyebrow">Masuk</div>
          <h1>Login</h1>
          <p className="tagline">Masuk ke akun Bank Waktu Anda.</p>
          <form className="auth-form" onSubmit={handleSubmit}>
            <input type="hidden" name="flow" value="signIn" />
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
                autoComplete="current-password"
                minLength={8}
              />
            </label>
            {error ? <p className="form-error">{error}</p> : null}
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? "Memproses..." : "Masuk"}
            </button>
          </form>
          <p className="auth-note">
            Belum punya akun? <Link to="/signup">Daftar di sini</Link>
          </p>
        </div>
      </div>
    </Layout>
  );
}
