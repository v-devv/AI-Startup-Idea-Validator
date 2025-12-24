import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useEffect } from "react";

const Home = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    api.get("/ideas").catch(() => {
    });
  }, []);

  const handleSubmit = async (e) => {
    if (loading) return;

    e.preventDefault();
    if (!title || !description) return;

    try {
      setLoading(true);
      await api.post("/ideas", { title, description });
      navigate("/dashboard");
    } catch (error) {
      alert(
  "AI is taking longer than usual. Please try again in a few seconds."
);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="w-full max-w-xl bg-white shadow-xl rounded-2xl p-8">
        <h1 className="text-3xl font-extrabold text-center text-gray-900">
          AI Startup Idea Validator
        </h1>
        <p className="text-center text-gray-500 mb-6">
          Validate your startup idea in seconds using AI
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-medium mb-1">
              Startup Title
            </label>
            <input
              type="text"
              placeholder="e.g. AI Resume Analyzer"
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring focus:ring-blue-300"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="block font-medium mb-1">
              Startup Description
            </label>
            <textarea
              rows="4"
              placeholder="Describe your startup idea..."
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring focus:ring-blue-300"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-[2] bg-gradient-to-r from-blue-600 to-indigo-600 
              text-white py-2.5 rounded-lg font-medium 
              hover:from-blue-700 hover:to-indigo-700 
              transition-all duration-200 disabled:opacity-60"
            >
              {loading ? "Analyzing..." : "Validate Idea"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="flex-1 border border-blue-600 text-blue-600 
              py-2.5 rounded-lg font-medium 
              hover:bg-blue-50 transition-all duration-200"
            >
              Dashboard
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Home;
