import { formatCompletedAt } from "../../utils/format";

type CompletedTask = {
  name: string;
  reward: number;
  completedAt: number;
};

type CompletedTasksCardProps = {
  completedTasks: CompletedTask[];
};

export function CompletedTasksCard({ completedTasks }: CompletedTasksCardProps) {
  return (
    <div className="card card-spaced">
      <h2>Riwayat Tugas Selesai</h2>

      {completedTasks.length === 0 ? (
        <p className="empty">Belum ada tugas yang diselesaikan.</p>
      ) : (
        <ul className="completed-list">
          {completedTasks.map((task, index) => {
            const { day, date, time } = formatCompletedAt(task.completedAt);

            return (
              <li
                key={`${task.completedAt}-${index}`}
                className="completed-item"
              >
                <div className="task-check done" aria-hidden="true">
                  ✓
                </div>
                <div className="completed-body">
                  <div className="completed-row">
                    <span className="task-name">{task.name}</span>
                    <span className="task-reward">+{task.reward}m</span>
                  </div>
                  <div className="completed-meta">
                    <span>{day}</span>
                    <span className="completed-meta-sep">·</span>
                    <span>{date}</span>
                    <span className="completed-meta-sep">·</span>
                    <span>{time}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
