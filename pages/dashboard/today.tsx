// today page placeholder
// ===============================
// TASKS DUE TODAY PAGE (FULL)
// ===============================
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export default function TodayDashboard() {
  const qc = useQueryClient();

  const fetchTasks = async () => {
    const res = await fetch("/api/tasks");
    if (!res.ok) throw new Error("Failed to fetch tasks");
    const { tasks } = await res.json();
    return tasks;
  };

  const { data, isLoading } = useQuery(["tasks-today"], fetchTasks);

  const markDone = useMutation(
    async (id: string) => {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "completed" }),
      });
      if (!res.ok) throw new Error("Failed to update task");
    },
    {
      onSuccess: () => qc.invalidateQueries(["tasks-today"])
    }
  );

  if (isLoading) return <p>Loading…</p>;

  return (
    <div>
      <h1>Tasks Due Today</h1>

      <table border={1} cellPadding={10}>
        <thead>
          <tr>
            <th>Title</th>
            <th>Type</th>
            <th>Due</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {data?.map((t: any) => (
            <tr key={t.id}>
              <td>{t.title}</td>
              <td>{t.type}</td>
              <td>{new Date(t.due_at).toLocaleString()}</td>
              <td>{t.status}</td>
              <td>
                {t.status !== "completed" && (
                  <button onClick={() => markDone.mutate(t.id)}>
                    Mark Complete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
