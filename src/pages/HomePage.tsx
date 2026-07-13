import { Link } from "react-router-dom";
import { Layout } from "../components/Layout";

export function HomePage() {
  return (
    <Layout>
      <div className="wrap">
        <div className="eyebrow">Bank Waktu</div>
        <h1>Produktif dulu, scroll kemudian.</h1>
        <p className="tagline">
          Selesaikan tugas untuk mengisi bank waktu bebas. Scroll dan istirahat cuma
          bisa dipakai dari saldo yang sudah kamu hasilkan sendiri.
        </p>
        <div className="landing-actions">
          <Link to="/login" className="btn-primary">
            Login
          </Link>
          <Link to="/signup" className="btn-ghost">
            Daftar
          </Link>
        </div>
      </div>
    </Layout>
  );
}
