import { formatChartDay } from "../../utils/format";

type DayStat = {
  dateKey: string;
  earned: number;
  used: number;
  tasksDone: number;
};

type HistoryCardProps = {
  today: DayStat;
  dailyStats: DayStat[];
};

export function HistoryCard({ today, dailyStats }: HistoryCardProps) {
  const maxValue = Math.max(
    10,
    ...dailyStats.map((day) => Math.max(day.earned, day.used)),
  );

  return (
    <div className="card card-spaced">
      <h2>Hari Ini &amp; Riwayat</h2>
      <div className="stats-grid">
        <div className="stat">
          <div className="stat-num stat-earned">{today.earned}</div>
          <div className="stat-label">Menit dihasilkan</div>
        </div>
        <div className="stat">
          <div className="stat-num stat-used">{today.used}</div>
          <div className="stat-label">Menit dipakai</div>
        </div>
        <div className="stat">
          <div className="stat-num stat-tasks">{today.tasksDone}</div>
          <div className="stat-label">Tugas selesai</div>
        </div>
      </div>

      <div className="chart">
        {dailyStats.map((day) => {
          const earnedHeight = Math.round((day.earned / maxValue) * 45);
          const usedHeight = Math.round((day.used / maxValue) * 45);

          return (
            <div key={day.dateKey} className="chart-col">
              <div className="chart-bars">
                <div className="bar-earned" style={{ height: `${earnedHeight}px` }} />
                <div className="bar-used" style={{ height: `${usedHeight}px` }} />
              </div>
              <div className="chart-day">{formatChartDay(day.dateKey)}</div>
            </div>
          );
        })}
      </div>

      <div className="legend">
        <span>
          <span className="dot" style={{ background: "var(--amber)" }} />
          Dihasilkan
        </span>
        <span>
          <span className="dot" style={{ background: "var(--rust)" }} />
          Dipakai
        </span>
      </div>
    </div>
  );
}
