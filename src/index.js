require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

const PORT = process.env.PORT || 4001;
const BROWSERLESS_URL = process.env.BROWSERLESS_URL || "https://production-sfo.browserless.io/pdf";
const BROWSERLESS_TOKEN = process.env.BROWSERLESS_TOKEN;
const SERVICE_AUTH_TOKEN = process.env.SERVICE_AUTH_TOKEN;

app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : "*",
    methods: ["GET", "POST"],
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "browserless-pdf-service" });
});

app.post("/pdf/generate", async (req, res) => {
  try {
    if (SERVICE_AUTH_TOKEN) {
      const incomingToken = req.header("x-service-token");
      if (!incomingToken || incomingToken !== SERVICE_AUTH_TOKEN) {
        return res.status(401).json({ error: "Unauthorized" });
      }
    }

    if (!BROWSERLESS_TOKEN) {
      return res.status(500).json({ error: "Missing BROWSERLESS_TOKEN" });
    }

    const {
      url,
      html,
      options = {
        format: "A4",
        printBackground: true,
      },
      fileName = "document.pdf",
    } = req.body || {};

    if (!url && !html) {
      return res.status(400).json({ error: "Either 'url' or 'html' is required" });
    }

    if (url && typeof url !== "string") {
      return res.status(400).json({ error: "'url' must be a string" });
    }

    if (html && typeof html !== "string") {
      return res.status(400).json({ error: "'html' must be a string" });
    }

    const browserlessResponse = await fetch(`${BROWSERLESS_URL}?token=${encodeURIComponent(BROWSERLESS_TOKEN)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ url, html, options }),
    });

    if (!browserlessResponse.ok) {
      const text = await browserlessResponse.text();
      return res.status(502).json({
        error: "Failed to generate PDF from Browserless",
        details: text || browserlessResponse.statusText,
      });
    }

    const pdfBuffer = Buffer.from(await browserlessResponse.arrayBuffer());

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=${fileName}`);
    return res.status(200).send(pdfBuffer);
  } catch (error) {
    console.error("PDF generation failed:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

app.listen(PORT, () => {
  console.log(`browserless-pdf-service running on http://localhost:${PORT}`);
});
