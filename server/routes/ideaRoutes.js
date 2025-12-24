const express = require("express");
const router = express.Router();
const Idea = require("../models/Idea");
const analyzeIdea = require("../services/aiService");


const normalizeToString = (value) => {
  if (!value) return "";

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "number") {
    return value.toString();
  }

  if (typeof value === "object") {
    return Object.entries(value)
      .map(([key, val]) => {
        if (Array.isArray(val)) {
          return `${key}: ${val.join(", ")}`;
        }
        return `${key}: ${val}`;
      })
      .join(" | ");
  }

  return String(value);
};

router.post("/", async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res
        .status(400)
        .json({ message: "Title and description required" });
    }

    let aiReport = await analyzeIdea(title, description);

    aiReport.problem = normalizeToString(aiReport.problem);
    aiReport.customer = normalizeToString(aiReport.customer);
    aiReport.market = normalizeToString(aiReport.market);
    aiReport.justification = normalizeToString(aiReport.justification);
    aiReport.risk_level = normalizeToString(aiReport.risk_level);

    if (typeof aiReport.profitability_score !== "number") {
      const parsed = parseInt(aiReport.profitability_score, 10);
      aiReport.profitability_score = isNaN(parsed)
        ? 50
        : Math.min(100, Math.max(0, parsed));
    }

    if (aiReport.competitor) {
      if (
        Array.isArray(aiReport.competitor) &&
        typeof aiReport.competitor[0] === "object"
      ) {
        aiReport.competitor = aiReport.competitor.map(
          (c) => `${c.name} – ${c.differentiation}`
        );
      }

      if (!Array.isArray(aiReport.competitor)) {
        aiReport.competitor = Object.entries(aiReport.competitor).map(
          ([company, desc]) => `${company} – ${desc}`
        );
      }
    }

    if (!Array.isArray(aiReport.competitor)) {
      aiReport.competitor = [
        "Competitor A – Generic competitor",
        "Competitor B – Generic competitor",
        "Competitor C – Generic competitor",
      ];
    }

    const idea = await Idea.create({
      title,
      description,
      aiReport,
    });

    res.status(201).json(idea);
  } catch (error) {
    console.error("AI ERROR:", error.message);
    res.status(500).json({
      message: "Idea validation failed",
      error: error.message,
    });
  }
});

router.get("/", async (req, res) => {
  const ideas = await Idea.find().sort({ createdAt: -1 });
  res.json(ideas);
});


router.get("/:id", async (req, res) => {
  try {
    const idea = await Idea.findById(req.params.id);
    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }
    res.json(idea);
  } catch {
    res.status(400).json({ message: "Invalid ID" });
  }
});


router.delete("/:id", async (req, res) => {
  try {
    const idea = await Idea.findByIdAndDelete(req.params.id);
    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }
    res.json({ message: "Idea deleted successfully" });
  } catch {
    res.status(400).json({ message: "Invalid ID" });
  }
});

module.exports = router;
