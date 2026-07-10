import { useMutation } from "convex/react";
import { useState } from "react";
import type { Doc, Id } from "../../../convex/_generated/dataModel";
import { api } from "../../../convex/_generated/api";
import { playTaskCompleteSound } from "../../utils/sounds";

type TaskCardProps = {
  tasks: Doc<"tasks">[];
};

export function TaskCard({ tasks }: TaskCardProps) {
  const addTask = useMutation(api.bankWaktu.addTask);
  const completeTask = useMutation(api.bankWaktu.completeTask);
  const deleteTask = useMutation(api.bankWaktu.deleteTask);

  const [taskName, setTaskName] = useState("");
  const [taskReward, setTaskReward] = useState(20);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleAddTask() {
    const name = taskName.trim();
    if (!name) {
      return;
    }

    setIsSubmitting(true);
    try {
      await addTask({ name, reward: taskReward });
      setTaskName("");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCompleteTask(taskId: Id<"tasks">) {
    await completeTask({ taskId });
    playTaskCompleteSound();
  }

  return (
    <div className="card">
      <h2>Tugas</h2>
      <div className="task-form">
        <input
          type="text"
          value={taskName}
          placeholder="Nama tugas..."
          onChange={(event) => setTaskName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              void handleAddTask();
            }
          }}
        />
        <div className="task-reward-field">
          <label className="task-reward-label" htmlFor="task-reward">
            berapa reward yang anda inginkan
          </label>
          <select
            id="task-reward"
            value={taskReward}
            onChange={(event) => setTaskReward(Number(event.target.value))}
          >
            <option value={10}>+10 menit</option>
            <option value={20}>+20 menit</option>
            <option value={30}>+30 menit</option>
            <option value={45}>+45 menit</option>
          </select>
        </div>
        <button
          type="button"
          className="btn-primary"
          disabled={isSubmitting}
          onClick={() => void handleAddTask()}
        >
          Tambah
        </button>
      </div>

      <ul className="task-list">
        {tasks.length === 0 ? (
          <li className="empty">
            Belum ada tugas. Tambahkan satu untuk mulai isi bank waktu.
          </li>
        ) : (
          tasks.map((task) => (
            <li key={task._id} className="task-item">
              <button
                type="button"
                className="task-check"
                aria-label={`Selesaikan ${task.name}`}
                onClick={() => void handleCompleteTask(task._id)}
              />
              <div className="task-name">{task.name}</div>
              <div className="task-reward">+{task.reward}m</div>
              <button
                type="button"
                className="task-del"
                aria-label={`Hapus ${task.name}`}
                onClick={() => void deleteTask({ taskId: task._id })}
              >
                ✕
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
