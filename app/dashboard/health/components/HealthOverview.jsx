"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function HealthOverview() {
  const [loading, setLoading] = useState(true);
  const [mindScore, setMindScore] = useState(null);
  const [bodyScore, setBodyScore] = useState(null);
  const [overallScore, setOverallScore] = useState(null);

  // ✅ Function to fetch data
  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/auth/updates/me", {
        method: "GET",
        cache: "no-store", // Avoid stale cache
      });

      if (!res.ok) {
        throw new Error(`Failed to fetch: ${res.status}`);
      }

      const data = await res.json();
      const mind = data.mindScore ?? null;
      const body = data.bodyScore ?? null;
      const overall = mind && body ? (mind + body) / 2 : mind || body || null;

      setMindScore(mind);
      setBodyScore(body);
      setOverallScore(overall);
    } catch (err) {
      console.error("Fetch error in HealthOverview:", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch on mount
  useEffect(() => {
    fetchData();
  }, []);

  // ✅ Listen for update trigger from UpdateSection
  useEffect(() => {
    const handleRefresh = () => {
      fetchData();
    };
    window.addEventListener("healthUpdated", handleRefresh);
    return () => window.removeEventListener("healthUpdated", handleRefresh);
  }, []);

  const renderScoreCard = (title, score, color) => (
    <motion.div
      key={title}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.03 }}
      className="flex flex-col items-center bg-white rounded-2xl shadow-md p-6 w-64"
    >
      <h3 className="text-lg font-medium text-gray-800">{title}</h3>
      {score !== null ? (
        <>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {score.toFixed(1)} / 100
          </p>
          <div className="w-full bg-gray-200 rounded-full h-3 mt-4">
            <div
              className={`h-3 rounded-full ${color} transition-all duration-500`}
              style={{ width: `${score}%` }}
            />
          </div>
        </>
      ) : (
        <p className="text-gray-500 mt-2">No data yet</p>
      )}
    </motion.div>
  );

  if (loading) {
    return (
      <div className="text-center py-10 text-gray-500 animate-pulse">
        Loading health overview...
      </div>
    );
  }

  return (
    <div className="flex flex-wrap justify-center gap-6 mt-8">
      {renderScoreCard("Mind Health", mindScore, "bg-purple-400")}
      {renderScoreCard("Body Health", bodyScore, "bg-blue-400")}
      {renderScoreCard("Overall Balance", overallScore, "bg-green-400")}
    </div>
  );
}
