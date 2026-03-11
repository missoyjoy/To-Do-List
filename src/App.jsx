import React, { useState, useEffect } from "react";

function App() {

  const categories = ["daily", "weekly", "monthly"];

  const [currentCategory, setCurrentCategory] = useState("daily");
  const [task, setTask] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  const today = new Date().toLocaleDateString();

  const [tasks, setTasks] = useState(() => {

    const saved = localStorage.getItem("tasks");

    const defaultTasks = {
      daily: [],
      weekly: [],
      monthly: [],
      history: {}
    };

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...defaultTasks, ...parsed };
      } catch {
        return defaultTasks;
      }
    }

    return defaultTasks;

  });

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const currentTasks = tasks[currentCategory] || [];
  const addTask = () => {

    if (!task.trim()) return;

    if (editingIndex !== null) {

      const updated = [...currentTasks];
      updated[editingIndex].text = task;

      setTasks({
        ...tasks,
        [currentCategory]: updated
      });

      setEditingIndex(null);

    } else {

      setTasks({
        ...tasks,
        [currentCategory]: [
          ...currentTasks,
          { text: task, completed: false }
        ]
      });

    }

    setTask("");

  };

  // TOGGLE COMPLETE
  const toggleComplete = (index) => {

    const updated = [...currentTasks];
    updated[index].completed = !updated[index].completed;

    if (updated[index].completed && currentCategory === "daily") {

      const todayHistory = tasks.history[today] || [];

      setTasks({
        ...tasks,
        history: {
          ...tasks.history,
          [today]: [...todayHistory, updated[index].text]
        },
        [currentCategory]: updated
      });

    } else {

      setTasks({
        ...tasks,
        [currentCategory]: updated
      });

    }

  };
  const deleteTask = (index) => {

    const updated = currentTasks.filter((_, i) => i !== index);

    setTasks({
      ...tasks,
      [currentCategory]: updated
    });

  };

  // EDIT TASK
  const editTask = (index) => {

    setTask(currentTasks[index].text);
    setEditingIndex(index);

  };

  // CLEAR COMPLETED
  const clearCompleted = () => {

    const updated = currentTasks.filter(t => !t.completed);

    setTasks({
      ...tasks,
      [currentCategory]: updated
    });

  };

  const completed = currentTasks.filter(t => t.completed).length;
  const total = currentTasks.length;

  const progress = total === 0 ? 0 : (completed / total) * 100;

  const allCompleted =
    total > 0 && currentTasks.every(t => t.completed);

  return (

    <div className={`${darkMode ? "bg-gray-900 text-white" : "bg-gradient-to-r from-purple-200 via-pink-100 to-yellow-100"} min-h-screen flex items-center justify-center`}>

      <div className="w-full max-w-md bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-xl">

        {/* HEADER */}

        <div className="flex justify-between items-center mb-4">

          <h1 className="text-3xl font-bold text-purple-700">
            Smart Todo
          </h1>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="bg-purple-500 text-white px-3 py-1 rounded"
          >
            {darkMode ? "Light" : "Dark"}
          </button>

        </div>

        <p className="text-center mb-5">
          Consistency beats motivation. Show up and build.
        </p>

        <div className="flex justify-center gap-2 mb-5">

          {categories.map(cat => (

            <button
              key={cat}
              onClick={() => setCurrentCategory(cat)}
              className={`px-3 py-1 rounded-full capitalize ${
                currentCategory === cat
                  ? "bg-purple-500 text-white"
                  : "bg-purple-100 text-black"
              }`}
            >
              {cat}
            </button>

          ))}

        </div>

        {/* ADD TASK */}

        <div className="flex mb-4">

          <input
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder={`Add ${currentCategory} task`}
            className="flex-grow p-2 border rounded-l-lg"
          />

          <button
            onClick={addTask}
            className="bg-purple-500 text-white px-4 rounded-r-lg"
          >
            {editingIndex !== null ? "Update" : "Add"}
          </button>

        </div>

        {/* PROGRESS */}

        <div className="mb-3">

          <p className="text-sm mb-1">
            {completed} / {total} tasks completed
          </p>

          <div className="w-full bg-gray-200 h-3 rounded">

            <div
              style={{ width: `${progress}%` }}
              className="bg-green-500 h-3 rounded transition-all"
            />

          </div>

        </div>

        {/* TASK LIST */}

        <ul>

          {currentTasks.map((t, index) => (

            <li
              key={index}
              className="flex justify-between items-center bg-purple-50 p-2 mb-2 rounded hover:scale-[1.02] transition"
            >

              <span
                onClick={() => toggleComplete(index)}
                className={`cursor-pointer ${
                  t.completed
                    ? "line-through text-gray-400"
                    : ""
                }`}
              >
                {t.text}
              </span>

              <div className="flex gap-2">

                <button
                  onClick={() => editTask(index)}
                  className="text-blue-500"
                >
                  Edit
                </button>

                <button
                  onClick={() => deleteTask(index)}
                  className="text-red-500"
                >
                  ✕
                </button>

              </div>

            </li>

          ))}

        </ul>

        {/* CLEAR COMPLETED */}

        {currentTasks.some(t => t.completed) && (

          <button
            onClick={clearCompleted}
            className="w-full mt-3 bg-red-400 text-white py-2 rounded"
          >
            Clear Completed
          </button>

        )}

        {/* CONGRATS MESSAGE */}

        {allCompleted && (

          <div className="mt-4 bg-green-200 text-green-800 p-2 rounded text-center">

            🎉 Congratulations! All {currentCategory} tasks completed!

          </div>

        )}

        {/* DAILY HISTORY */}

        {tasks.history[today] && currentCategory === "daily" && (

          <div className="mt-6">

            <h3 className="font-bold mb-2">
              Today's Completed Daily Tasks
            </h3>

            <ul className="text-sm">

              {tasks.history[today].map((t, i) => (
                <li key={i}>✔ {t}</li>
              ))}

            </ul>

          </div>

        )}

      </div>

    </div>

  );
}

export default App;

