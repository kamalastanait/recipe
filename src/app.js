const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const recipeRoutes = require("./routes/recipeRoutes");
const externalRoutes = require("./routes/externalRoutes");

const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

// ✅ serve warm HTML UI
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

// ✅ Requirement: second resource must be /api/resource
app.use("/api/resource", recipeRoutes);

// optional alias
app.use("/api/recipes", recipeRoutes);

app.use("/api/external", externalRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
