import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

export default function TaskDetails() {
  const { id } = useParams();
  const [task, setTask] = useState({});
  const token = localStorage.getItem("token");

  const priorityColor = (priority) => {
    if (priority === "High") return "text-red-600";
    if (priority === "Medium") return "text-yellow-600";
    return "text-green-600";
  };

  useEffect(() => {
    axios.get("http://localhost:5000/api/tasks", {
      headers: { Authorization: token },
    }).then(res => {
      setTask(res.data.find(t => t._id === id));
    });
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-xl shadow max-w-lg w-full">
        <h2 className="text-2xl font-bold mb-4">{task.title}</h2>

        <p className="text-gray-700 mb-4">{task.description}</p>

        <div className="space-y-2">
          <p>
            <span className="font-semibold">Priority:</span>{" "}
            <span className={priorityColor(task.priority)}>
              {task.priority}
            </span>
          </p>

          <p>
            <span className="font-semibold">Status:</span> {task.status}
          </p>

          <p>
            <span className="font-semibold">Due Date:</span>{" "}
            {task.dueDate?.slice(0, 10)}
          </p>
        </div>
      </div>
    </div>
  );
}
