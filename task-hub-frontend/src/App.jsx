import { useEffect, useState } from "react";

const API_BASE = "http://127.0.0.1:8000";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPriority, setEditPriority] = useState("medium");

  async function fetchTasks() {
    try {
      setError("");
      const res = await fetch(`${API_BASE}/tasks`);
      if (!res.ok) throw new Error(`GET /tasks failed (${res.status})`);
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      setError("");
      const res = await fetch(`${API_BASE}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          priority,
        }),
      });
      if (!res.ok) throw new Error(`POST /tasks failed (${res.status})`);
      setTitle("");
      setPriority("medium");
      await fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggle(id, currentCompleted) {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;

    try {
      setError("");
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: target.title,
          priority: target.priority,
          completed: !currentCompleted,
        }),
      });
      if (!res.ok) throw new Error(`PUT /tasks/${id} failed (${res.status})`);
      await fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(task) {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditPriority(task.priority);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditTitle("");
    setEditPriority("medium");
  }

  async function handleSaveEdit(id, currentCompleted) {
    const trimmed = editTitle.trim();
    if (!trimmed) return;

    try {
      setError("");
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: trimmed,
          priority: editPriority,
          completed: currentCompleted,
        }),
      });
      if (!res.ok) throw new Error(`PUT /tasks/${id} failed (${res.status})`);
      cancelEdit();
      await fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      setError("");
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`DELETE /tasks/${id} failed (${res.status})`);
      if (editingId === id) cancelEdit();
      await fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.heading}>Task Hub</h1>

        <form onSubmit={handleCreate} style={styles.form}>
          <input
            type="text"
            placeholder="Add a new task..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={styles.input}
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            style={styles.select}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <button type="submit" style={styles.addBtn}>
            Add
          </button>
        </form>

        {error && <p style={styles.error}>{error}</p>}

        {loading ? (
          <p style={styles.empty}>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p style={styles.empty}>No tasks yet. Add one above.</p>
        ) : (
          <ul style={styles.list}>
            {tasks.map((task) => {
              const isEditing = editingId === task.id;
              return (
                <li key={task.id} style={styles.item}>
                  {isEditing ? (
                    <div style={styles.editRow}>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        style={styles.editInput}
                      />
                      <select
                        value={editPriority}
                        onChange={(e) => setEditPriority(e.target.value)}
                        style={styles.select}
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(task.id, task.completed)}
                        style={styles.saveBtn}
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        style={styles.cancelBtn}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <label style={styles.label}>
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => handleToggle(task.id, task.completed)}
                        />
                        <span
                          style={{
                            ...styles.title,
                            textDecoration: task.completed ? "line-through" : "none",
                            opacity: task.completed ? 0.6 : 1,
                          }}
                        >
                          {task.title}
                        </span>
                        <span style={styles.badge}>{task.priority}</span>
                      </label>
                      <div style={styles.actions}>
                        <button
                          type="button"
                          onClick={() => startEdit(task)}
                          style={styles.editBtn}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(task.id)}
                          style={styles.deleteBtn}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#0f172a",
    color: "#f8fafc",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    padding: "48px 16px",
    fontFamily: "system-ui, -apple-system, sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: "560px",
    backgroundColor: "#1e293b",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.3)",
  },
  heading: {
    margin: "0 0 20px",
    fontSize: "24px",
  },
  form: {
    display: "flex",
    gap: "8px",
    marginBottom: "16px",
  },
  input: {
    flex: 1,
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #334155",
    backgroundColor: "#0f172a",
    color: "#f8fafc",
    fontSize: "14px",
  },
  select: {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #334155",
    backgroundColor: "#0f172a",
    color: "#f8fafc",
    fontSize: "14px",
  },
  addBtn: {
    padding: "10px 16px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#3b82f6",
    color: "#ffffff",
    fontWeight: 600,
    cursor: "pointer",
  },
  error: {
    color: "#f87171",
    backgroundColor: "rgba(248, 113, 113, 0.1)",
    padding: "10px 12px",
    borderRadius: "8px",
    fontSize: "14px",
    marginBottom: "12px",
  },
  list: {
    listStyle: "none",
    padding: 0,
    margin: 0,
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  item: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "8px",
    padding: "10px 12px",
    borderRadius: "8px",
    backgroundColor: "#0f172a",
    border: "1px solid #334155",
  },
  label: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    cursor: "pointer",
    flexWrap: "wrap",
  },
  title: {
    fontSize: "15px",
  },
  badge: {
    fontSize: "12px",
    padding: "2px 8px",
    borderRadius: "999px",
    backgroundColor: "#334155",
    color: "#cbd5e1",
  },
  actions: {
    display: "flex",
    gap: "6px",
  },
  editRow: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    width: "100%",
    flexWrap: "wrap",
  },
  editInput: {
    flex: 1,
    minWidth: "140px",
    padding: "8px 10px",
    borderRadius: "6px",
    border: "1px solid #475569",
    backgroundColor: "#1e293b",
    color: "#f8fafc",
    fontSize: "14px",
  },
  editBtn: {
    padding: "6px 10px",
    borderRadius: "6px",
    border: "1px solid #475569",
    backgroundColor: "transparent",
    color: "#e2e8f0",
    fontSize: "13px",
    cursor: "pointer",
  },
  saveBtn: {
    padding: "6px 10px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: "#22c55e",
    color: "#052e16",
    fontWeight: 600,
    fontSize: "13px",
    cursor: "pointer",
  },
  cancelBtn: {
    padding: "6px 10px",
    borderRadius: "6px",
    border: "1px solid #475569",
    backgroundColor: "transparent",
    color: "#cbd5e1",
    fontSize: "13px",
    cursor: "pointer",
  },
  deleteBtn: {
    padding: "6px 10px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: "#ef4444",
    color: "#ffffff",
    fontSize: "13px",
    cursor: "pointer",
  },
  empty: {
    textAlign: "center",
    color: "#64748b",
    fontSize: "14px",
    padding: "24px 0",
  },
};