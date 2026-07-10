import { useAuthActions, useConvexAuth } from "@convex-dev/auth/react";
import { Link, useNavigate } from "react-router-dom";

export function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { signOut } = useAuthActions();
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut();
    navigate("/");
  }

  return (
    <div className="app">
      <header className="app-header">
        <Link to="/" className="logo">
          Bank Waktu
        </Link>
        <nav className="nav">
          <Link to="/">Beranda</Link>
          {isLoading ? (
            <span className="nav-muted">...</span>
          ) : isAuthenticated ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <button type="button" className="nav-button" onClick={handleLogout}>
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup">Daftar</Link>
            </>
          )}
        </nav>
      </header>
      <main className="app-main">{children}</main>
    </div>
  );
}
