import axios from "axios";
import { useEffect, useState } from "react";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [task, setTask] = useState({});
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const headers = { Authorization: token };

  const priorityColor = (priority) => {
    if (priority === "High") return "bg-red-100 text-red-700";
    if (priority === "Medium") return "bg-yellow-100 text-yellow-700";
    return "bg-green-100 text-green-700";
  };

  const load = async () => {
    const res = await axios.get("http://localhost:5000/api/tasks", { headers });
    setTasks(res.data.sort((a, b) => a.order - b.order));
  };

  useEffect(() => { load(); }, []);

  const addTask = async () => {
    await axios.post("http://localhost:5000/api/tasks", task, { headers });
    setTask({});
    load();
  };

  const updateTask = async (id, data) => {
    await axios.put(`http://localhost:5000/api/tasks/${id}`, data, { headers });
    load();
  };

  const deleteTask = async (id) => {
    await axios.delete(`http://localhost:5000/api/tasks/${id}`, { headers });
    load();
  };

  const onDragEnd = async (result) => {
    if (!result.destination) return;
    const items = Array.from(tasks);
    const [moved] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, moved);

    setTasks(items);
    items.forEach((t, i) => updateTask(t._id, { order: i }));
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Task Dashboard</h1>

        {/* Add Task */}
        <div className="bg-white p-6 rounded-xl shadow mb-8 space-y-3">
          <input
            className="border p-2 w-full rounded"
            placeholder="Title"
            value={task.title || ""}
            onChange={e => setTask({ ...task, title: e.target.value })}
          />

          <textarea
            className="border p-2 w-full rounded"
            placeholder="Description"
            value={task.description || ""}
            onChange={e => setTask({ ...task, description: e.target.value })}
          />

          <div className="flex gap-3">
            <select
              className="border p-2 rounded w-1/2"
              onChange={e => setTask({ ...task, priority: e.target.value })}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <input
              type="date"
              className="border p-2 rounded w-1/2"
              onChange={e => setTask({ ...task, dueDate: e.target.value })}
            />
          </div>

          <button
            onClick={addTask}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Add Task
          </button>
        </div>

        {/* Task List */}
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="tasks">
            {(p) => (
              <div {...p.droppableProps} ref={p.innerRef}>
                {tasks.map((t, i) => (
                  <Draggable key={t._id} draggableId={t._id} index={i}>
                    {(p) => (
                      <div
                        ref={p.innerRef}
                        {...p.draggableProps}
                        {...p.dragHandleProps}
                        className={`bg-white p-4 rounded-xl shadow mb-3 flex items-center justify-between
                        ${t.status === "Completed" ? "opacity-60 line-through" : ""}`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={t.status === "Completed"}
                            onChange={() =>
                              updateTask(t._id, {
                                status: t.status === "Completed" ? "Pending" : "Completed",
                              })
                            }
                          />

                          <div
                            className="cursor-pointer"
                            onClick={() => navigate(`/task/${t._id}`)}
                          >
                            <h3 className="font-semibold">{t.title}</h3>
                            <p className="text-sm text-gray-500">
                              Due: {t.dueDate?.slice(0, 10)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className={`px-3 py-1 rounded-full text-sm ${priorityColor(t.priority)}`}>
                            {t.priority}
                          </span>

                          <button
                            onClick={() =>
                              updateTask(t._id, {
                                title: prompt("New title", t.title),
                              })
                            }
                            className="text-blue-600 hover:underline">
                            Edit
                          </button>

                          <button
                            onClick={() => deleteTask(t._id)}
                            className="text-red-600 hover:underline">
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}
                {p.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>
    </div>
  );
}
