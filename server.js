
require("dotenv").config();

const express = require("express");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("./database/db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is missing from .env");
}

// Home page
app.get("/", (req, res) => {
    res.render("index", { title: "SmartTask Dashboard" });
});

// REGISTER
app.post("/api/register", (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username?.trim() || !email?.trim() || !password) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        const hashedPassword = bcrypt.hashSync(password, 10);

        const result = db.prepare(`
            INSERT INTO users (username, email, password)
            VALUES (?, ?, ?)
        `).run(username.trim(), email.trim().toLowerCase(), hashedPassword);

        const token = jwt.sign(
            { userId: Number(result.lastInsertRowid) },
            JWT_SECRET,
            { expiresIn: "2h" }
        );

        res.status(201).json({
            message: "Registration successful!",
            token
        });

    } catch (error) {
        if (error.code === "ERR_SQLITE_ERROR") {
            return res.status(409).json({
                message: "This email may already be registered."
            });
        }

        res.status(500).json({ message: "Registration failed." });
    }
});

// LOGIN
app.post("/api/login", (req, res) => {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
        return res.status(400).json({
            message: "Email and password are required."
        });
    }

    const user = db.prepare(
        "SELECT * FROM users WHERE email = ?"
    ).get(email.trim().toLowerCase());

    if (!user || !bcrypt.compareSync(password, user.password)) {
        return res.status(401).json({
            message: "Invalid email or password."
        });
    }

    const token = jwt.sign(
        { userId: user.id },
        JWT_SECRET,
        { expiresIn: "2h" }
    );

    res.json({
        message: "Login successful!",
        token,
        username: user.username
    });
});

// JWT AUTHENTICATION MIDDLEWARE
function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Please login first."
        });
    }

    try {
        req.user = jwt.verify(token, JWT_SECRET);
        next();
    } catch {
        res.status(403).json({
            message: "Invalid or expired token."
        });
    }
}

// CREATE TASK
app.post("/api/tasks", authenticateToken, (req, res) => {
    const { task, description } = req.body;

    if (!task?.trim() || task.trim().length < 3) {
        return res.status(400).json({
            message: "Task title must contain at least 3 characters."
        });
    }

    const result = db.prepare(`
        INSERT INTO tasks (user_id, task, description)
        VALUES (?, ?, ?)
    `).run(
        req.user.userId,
        task.trim(),
        description?.trim() || ""
    );

    res.status(201).json({
        id: Number(result.lastInsertRowid),
        task: task.trim(),
        description: description?.trim() || ""
    });
});

// READ TASKS
app.get("/api/tasks", authenticateToken, (req, res) => {
    const tasks = db.prepare(`
        SELECT id, task, description
        FROM tasks
        WHERE user_id = ?
        ORDER BY id DESC
    `).all(req.user.userId);

    res.json(tasks);
});

// UPDATE TASK
app.put("/api/tasks/:id", authenticateToken, (req, res) => {
    const { task, description } = req.body;

    if (!task?.trim() || task.trim().length < 3) {
        return res.status(400).json({
            message: "Task title must contain at least 3 characters."
        });
    }

    const result = db.prepare(`
        UPDATE tasks
        SET task = ?, description = ?
        WHERE id = ? AND user_id = ?
    `).run(
        task.trim(),
        description?.trim() || "",
        Number(req.params.id),
        req.user.userId
    );

    if (result.changes === 0) {
        return res.status(404).json({ message: "Task not found." });
    }

    res.json({ message: "Task updated successfully." });
});

// DELETE TASK
app.delete("/api/tasks/:id", authenticateToken, (req, res) => {
    const result = db.prepare(`
        DELETE FROM tasks
        WHERE id = ? AND user_id = ?
    `).run(Number(req.params.id), req.user.userId);

    if (result.changes === 0) {
        return res.status(404).json({ message: "Task not found." });
    }

    res.json({ message: "Task deleted successfully." });
});

app.listen(PORT, () => {
    console.log(`SmartTask running at http://localhost:${PORT}`);
});
