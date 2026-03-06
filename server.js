// server.js
const express = require("express");
const path = require("path");
const cors = require("cors");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 3000;

// Point this to your FastAPI host:port
const RAG_SERVICE_URL = process.env.RAG_SERVICE_URL || "http://127.0.0.1:8000";

app.use(cors());
app.use(express.json());

// Serve static frontend
app.use(express.static(path.join(__dirname, "public")));

// Proxy route to FastAPI
app.post("/api/ask", async (req, res) => {
  try {
    const { query, k, kb } = req.body || {};
    const response = await axios.post(`${RAG_SERVICE_URL}/ask`, { query, k, kb });
    return res.json(response.data);
  } catch (err) {
    console.error("Proxy /api/ask error:", err?.response?.data || err.message);
    return res.status(err?.response?.status || 500).json({
      error: "Failed to reach RAG service",
      detail: err?.response?.data || err.message,
    });
  }
});

app.get("/api/kbs", async (req, res) => {
  try {
    const response = await axios.get(`${RAG_SERVICE_URL}/kbs`);
    return res.json(response.data);
  } catch (err) {
    console.error("Proxy /api/kbs error:", err?.response?.data || err.message);
    return res.status(err?.response?.status || 500).json({
      error: "Failed to reach RAG service",
      detail: err?.response?.data || err.message,
    });
  }
});

// ✅ Use a safe wildcard for Express 5 / path-to-regexp v6
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Web server listening on http://localhost:${PORT}`);
  console.log(`Proxying to RAG service at ${RAG_SERVICE_URL}`);
});