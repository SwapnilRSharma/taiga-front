// Simple Express server to serve the built Taiga frontend from "dist".
// This is used by Playwright to exercise the real UI in a production-like
// build without depending on an external stack being up.
const express = require("express");
const path = require("path");

const app = express();
const port = process.env.PORT || 4173;
const distDir = path.join(__dirname, "dist");

app.use(express.static(distDir));

// SPA fallback: always serve index.html and let Angular handle routing.
app.get("*", (req, res) => {
  res.sendFile(path.join(distDir, "index.html"));
});

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`taiga-front dist server listening on http://localhost:${port}`);
});
