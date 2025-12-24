import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api";

const IdeaDetail = () => {
  const { id } = useParams();
  const [idea, setIdea] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchIdea = async () => {
      try {
        const res = await api.get(`/ideas/${id}`);
        setIdea(res.data);
      } catch (error) {
        alert("Failed to load idea");
      } finally {
        setLoading(false);
      }
    };

    fetchIdea();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg font-medium">Loading report...</p>
      </div>
    );
  }

  if (!idea || !idea.aiReport) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg text-red-600">
          AI report not available
        </p>
      </div>
    );
  }

  const report = idea.aiReport;

  /* ---------------- NORMALIZERS ---------------- */

  const normalizeCompetitors = (competitor) => {
    if (!competitor) return [];

    // Case 1: ["A – desc", "B – desc"]
    if (Array.isArray(competitor) && typeof competitor[0] === "string") {
      return competitor;
    }

    // Case 2: [{ name, differentiation }]
    if (
      Array.isArray(competitor) &&
      typeof competitor[0] === "object"
    ) {
      return competitor.map(
        (c) => `${c.name} – ${c.differentiation}`
      );
    }

    // Case 3: { Company: desc }
    if (typeof competitor === "object") {
      return Object.entries(competitor).map(
        ([k, v]) => `${k} – ${v}`
      );
    }

    return [];
  };

  const normalizeTechStack = (tech) =>
    Array.isArray(tech) ? tech : [];

  const normalizeRisk = (value) => {
    if (!value) return "N/A";
    const text = value.toLowerCase();
    if (text.includes("low")) return "Low";
    if (text.includes("high")) return "High";
    if (text.includes("medium")) return "Medium";
    return "N/A";
  };

  const competitors = normalizeCompetitors(report.competitor);
  const techStack = normalizeTechStack(report.tech_stack);
  const riskLevel = normalizeRisk(report.risk_level);

  /* ---------------- UI ---------------- */

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-lg">
        <Link
          to="/dashboard"
          className="text-blue-600 hover:underline text-sm"
        >
          ← Back to Dashboard
        </Link>

        <h1 className="text-2xl font-bold mt-2">{idea.title}</h1>
        <p className="text-gray-600 mt-1">{idea.description}</p>

        <div className="mt-6 space-y-6">
          <Section title="Problem" content={report.problem} />
          <Section title="Customer" content={report.customer} />
          <Section title="Market" content={report.market} />

          <div>
            <h2 className="font-semibold text-lg mb-1">Competitors</h2>
            {competitors.length === 0 ? (
              <p className="text-gray-500 text-sm">
                No competitor data available
              </p>
            ) : (
              <ul className="list-disc pl-6 text-gray-700">
                {competitors.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h2 className="font-semibold text-lg mb-1">Tech Stack</h2>
            {techStack.length === 0 ? (
              <p className="text-gray-500 text-sm">
                No tech stack suggested
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {techStack.map((tech, i) => (
                  <span
                    key={i}
                    className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-8">
            <RiskBadge value={riskLevel} />
            <ScoreBadge value={report.profitability_score} />
          </div>

          <Section
            title="Justification"
            content={report.justification}
          />
        </div>
      </div>
    </div>
  );
};


const Section = ({ title, content }) => (
  <div className="border-l-4 border-blue-500 pl-4">
    <h2 className="font-semibold text-lg text-gray-900 mb-1">
      {title}
    </h2>
    <p className="text-gray-700 leading-relaxed">
      {content || "Not available"}
    </p>
  </div>
);

const RiskBadge = ({ value }) => {
  let color = "bg-gray-200 text-gray-800";
  if (value === "Low") color = "bg-green-100 text-green-700";
  if (value === "Medium")
    color = "bg-yellow-100 text-yellow-700";
  if (value === "High") color = "bg-red-100 text-red-700";

  return (
    <div>
      <h2 className="font-semibold mb-1">Risk Level</h2>
      <span
        className={`inline-block px-4 py-1 rounded-full text-sm font-medium ${color}`}
      >
        {value}
      </span>
    </div>
  );
};

const ScoreBadge = ({ value }) => (
  <div>
    <h2 className="font-semibold mb-1">Profitability Score</h2>
    <span className="inline-block px-4 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-700">
      {typeof value === "number" ? `${value} / 100` : "N/A"}
    </span>
  </div>
);

export default IdeaDetail;
