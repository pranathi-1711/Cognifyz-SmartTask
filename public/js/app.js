
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const authSection = document.getElementById("authSection");
const dashboardSection = document.getElementById("dashboardSection");
const authMessage = document.getElementById("authMessage");
const taskMessage = document.getElementById("taskMessage");
const loggedInName = document.getElementById("loggedInName");

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("task");
const descriptionInput = document.getElementById("description");
const taskList = document.getElementById("taskList");

const tokenKey = "smarttask_token";
const nameKey = "smarttask_username";

let token = sessionStorage.getItem(tokenKey);

function showMessage(element, message, success = false) {
    element.textContent = message;
    element.className = success ? "text-success mt-3" : "text-danger mt-3";
}

function updateAuthUI(username) {
    authSection.hidden = true;
    dashboardSection.hidden = false;
    loggedInName.textContent = username;
}

function logout() {
    sessionStorage.removeItem(tokenKey);
    sessionStorage.removeItem(nameKey);

    token = null;
    dashboardSection.hidden = true;
    authSection.hidden = false;
    taskList.innerHTML = "";
    taskForm.reset();

    showMessage(authMessage, "You have logged out.", true);
}

// REGISTER
registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(registerForm);

    const user = {
        username: formData.get("username").trim(),
        email: formData.get("email").trim(),
        password: formData.get("password")
    };

    try {
        const response = await fetch("/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(user)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Registration failed.");
        }

        token = data.token;
        sessionStorage.setItem(tokenKey, token);
        sessionStorage.setItem(nameKey, user.username);

        registerForm.reset();
        showMessage(authMessage, data.message, true);

        updateAuthUI(user.username);
        await loadTasks();

    } catch (error) {
        showMessage(authMessage, error.message);
    }
});

// LOGIN
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(loginForm);

    const credentials = {
        email: formData.get("email").trim(),
        password: formData.get("password")
    };

    try {
        const response = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(credentials)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed.");
        }

        token = data.token;
        sessionStorage.setItem(tokenKey, token);
        sessionStorage.setItem(nameKey, data.username);

        loginForm.reset();
        showMessage(authMessage, data.message, true);

        updateAuthUI(data.username);
        await loadTasks();

    } catch (error) {
        showMessage(authMessage, error.message);
    }
});

// LOGOUT
document.getElementById("logoutBtn").addEventListener("click", logout);

// AUTHENTICATED API REQUEST
async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            ...(options.headers || {}),
            Authorization: `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (response.status === 401 || response.status === 403) {
        logout();
        throw new Error("Session expired. Please login again.");
    }

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

// LOAD TASKS
async function loadTasks() {
    if (!token) return;

    try {
        const tasks = await apiRequest("/api/tasks");
        taskList.innerHTML = "";

        if (tasks.length === 0) {
            taskList.textContent = "No tasks yet. Add your first task!";
            return;
        }

        tasks.forEach((item) => {
            const card = document.createElement("div");
            card.className = "task-item card p-3 mb-3";

            const title = document.createElement("h5");
            title.textContent = item.task;

            const description = document.createElement("p");
            description.textContent = item.description || "No description";

            const editButton = document.createElement("button");
            editButton.className = "btn btn-warning btn-sm me-2";
            editButton.textContent = "Edit";

            const deleteButton = document.createElement("button");
            deleteButton.className = "btn btn-danger btn-sm";
            deleteButton.textContent = "Delete";

            editButton.addEventListener("click", () => editTask(item));
            deleteButton.addEventListener("click", () => deleteTask(item.id));

            card.append(title, description, editButton, deleteButton);
            taskList.appendChild(card);
        });

    } catch (error) {
        showMessage(taskMessage, error.message);
    }
}

// CREATE TASK
taskForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const task = taskInput.value.trim();
    const description = descriptionInput.value.trim();

    if (task.length < 3) {
        showMessage(taskMessage, "Task title must contain at least 3 characters.");
        return;
    }

    try {
        await apiRequest("/api/tasks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ task, description })
        });

        taskForm.reset();
        updatePreview();
        showMessage(taskMessage, "Task added successfully!", true);
        await loadTasks();

    } catch (error) {
        showMessage(taskMessage, error.message);
    }
});

// EDIT TASK
async function editTask(item) {
    const newTask = prompt("Enter updated task title:", item.task);

    if (newTask === null) return;

    if (newTask.trim().length < 3) {
        alert("Task title must contain at least 3 characters.");
        return;
    }

    const newDescription = prompt(
        "Enter updated description:",
        item.description || ""
    );

    if (newDescription === null) return;

    try {
        await apiRequest(`/api/tasks/${item.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                task: newTask.trim(),
                description: newDescription.trim()
            })
        });

        showMessage(taskMessage, "Task updated successfully!", true);
        await loadTasks();

    } catch (error) {
        showMessage(taskMessage, error.message);
    }
}

// DELETE TASK
async function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
        await apiRequest(`/api/tasks/${id}`, {
            method: "DELETE"
        });

        showMessage(taskMessage, "Task deleted successfully!", true);
        await loadTasks();

    } catch (error) {
        showMessage(taskMessage, error.message);
    }
}

// LIVE PREVIEW AND CHARACTER COUNTER
function updatePreview() {
    document.getElementById("previewTask").textContent =
        taskInput.value || "Your task will appear here.";

    document.getElementById("previewDescription").textContent =
        descriptionInput.value || "Your description will appear here.";

    document.getElementById("charCount").textContent =
        `${descriptionInput.value.length}/200 characters`;
}

taskInput.addEventListener("input", updatePreview);
descriptionInput.addEventListener("input", updatePreview);

// RESTORE SESSION
if (token) {
    const username = sessionStorage.getItem(nameKey);

    if (username) {
        updateAuthUI(username);
        loadTasks();
    } else {
        logout();
    }
}

function checkPasswordStrength(password) {
    const bar = document.getElementById("strengthBar");
    const text = document.getElementById("strengthText");

    if (!bar || !text) return;

    if (password.length === 0) {
        bar.style.width = "0%";
        text.textContent = "Password strength: Not entered";
        bar.className = "progress-bar";
        return;
    }

    let score = 0;

    if (password.length >= 8) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    const levels = ["Weak", "Fair", "Good", "Strong"];
    const colors = ["bg-danger", "bg-warning", "bg-info", "bg-success"];

    const level = Math.max(1, score);

    bar.style.width = (level * 25) + "%";
    bar.className = "progress-bar " + colors[level - 1];

    text.textContent = "Password strength: " + levels[level - 1];
}
