import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Layout } from "../components/Layout";
import { FreeTimeCard } from "../components/bank-waktu/FreeTimeCard";
import { CompletedTasksCard } from "../components/bank-waktu/CompletedTasksCard";
import { HistoryCard } from "../components/bank-waktu/HistoryCard";
import { TaskCard } from "../components/bank-waktu/TaskCard";

export function DashboardPage() {
  const dashboard = useQuery(api.bankWaktu.getDashboard);

  return (
    <Layout>
      <div className="wrap">
        {dashboard === undefined ? (
          <p className="empty">Memuat dashboard...</p>
        ) : dashboard === null || !dashboard.profile ? (
          <p className="empty">Profil belum tersedia. Coba logout lalu login kembali.</p>
        ) : (
          <>
            <div className="eyebrow">Bank Waktu</div>
            <h1>Produktif dulu, scroll kemudian.</h1>
            <p className="tagline">
              Halo, {dashboard.profile.name}. Selesaikan tugas untuk mengisi bank waktu
              bebas. Scroll dan istirahat cuma bisa dipakai dari saldo yang sudah kamu
              hasilkan sendiri.
            </p>

            <div className="grid">
              <FreeTimeCard bankMinutes={dashboard.profile.timeBalance} />
              <TaskCard tasks={dashboard.tasks} />
            </div>

            <HistoryCard today={dashboard.today} dailyStats={dashboard.dailyStats} />
            <CompletedTasksCard completedTasks={dashboard.completedTasks} />
          </>
        )}
      </div>
    </Layout>
  );
}
