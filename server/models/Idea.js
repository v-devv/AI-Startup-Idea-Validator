const mongoose = require("mongoose");

const IdeaSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    aiReport: {
      problem: String,
      customer: String,
      market: String,
      competitor: Array,
      tech_stack: Array,
      risk_level: String,
      profitability_score: Number,
      justification: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Idea", IdeaSchema);
