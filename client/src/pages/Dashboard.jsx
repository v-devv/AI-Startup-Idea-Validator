import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

const Dashboard = () => {
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIdeas();
  }, []);

  const fetchIdeas = async () => {
    try {
      const res = await api.get("/ideas");
      setIdeas(res.data);
    } catch (error) {
      alert("Failed to load ideas");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirm = window.confirm(
      "Are you sure you want to delete this idea?"
    );
    if (!confirm) return;

    try {
      await api.delete(`/ideas/${id}`);
      setIdeas((prev) => prev.filter((idea) => idea._id !== id));
    } catch (error) {
      alert("Failed to delete idea");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg font-medium">Loading ideas...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Submitted Ideas</h1>
          <Link
            to="/"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            + New Idea
          </Link>
        </div>

        {ideas.length === 0 ? (
          <div className="text-center text-gray-500 mt-16">
            <p className="text-lg">No ideas yet 🚀</p>
            <p className="text-sm mt-1">
              Submit your first startup idea to get AI validation.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {ideas.map((idea) => (
              <div
                key={idea._id}
                className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition-all flex justify-between items-start"
              >
                <Link to={`/ideas/${idea._id}`} className="flex-1">
                  <h2 className="text-lg font-semibold">{idea.title}</h2>
                  <p className="text-gray-600 mt-1 line-clamp-2">
                    {idea.description}
                  </p>
                  <p className="text-sm text-gray-400 mt-2">
                    Profitability Score:{" "}
                    <span className="font-semibold text-black">
                      {idea.aiReport?.profitability_score}
                    </span>
                  </p>
                </Link>

                <button
                  onClick={() => handleDelete(idea._id)}
                  className="ml-4 text-red-600 hover:text-red-800 text-sm font-medium cursor-pointer"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
