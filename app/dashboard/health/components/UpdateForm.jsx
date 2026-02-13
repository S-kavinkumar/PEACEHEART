// UpdateForm
"use client";

import { useState } from "react";
import { motion } from "framer-motion";

function RatingSlider({ label, value, setValue, meanings }) {
  return (
    <div className="font-medium space-y-1">
      {/* Question + Value + Meaning on same line */}
      <div className="flex items-center justify-between text-xs">
        <p className="text-gray-700 truncate max-w-[60%]">{label}</p>
        <div className="flex items-center gap-1 text-indigo-600 font-semibold text-sm">
          <span>{value}</span>
          <span className="text-[10px]">{meanings[value]}</span>
        </div>
      </div>

      <input
        type="range"
        min="1"
        max="5"
        step="1"
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className="w-full h-1 accent-indigo-500 rounded-full"
      />
      <div className="flex justify-between text-[10px] text-gray-500">
        <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span>
      </div>
    </div>
  );
}

export default function UpdateForm({ preference = "daily", onCancel, onSubmit }) {
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [mindAnswers, setMindAnswers] = useState([3, 3, 3, 3, 3]);
  const [bodyAnswers, setBodyAnswers] = useState([3, 3, 3, 3, 3]);

  const mindQuestions = [
    "How calm did you feel today?",
    "Did tasks feel manageable?",
    "Were you able to ease stress well?",
    "How positive did you feel about yourself?",
    "How connected did you feel with others?",
  ];

  const bodyQuestions = [
    "How energetic did your body feel?",
    "Did you sleep well enough?",
    "Did you move or stay active?",
    "Did your meals feel balanced?",
    "How comfortable did your body feel overall?",
  ];

  const meanings = {
    1: "Very Low",
    2: "Low",
    3: "Neutral",
    4: "Good",
    5: "Great",
    calm: { 1: "Anxious", 2: "Tense", 3: "Neutral", 4: "Calm", 5: "Peaceful" },
    tasks: { 1: "Overwhelming", 2: "Hard", 3: "Manageable", 4: "Easy", 5: "Effortless" },
    stress: { 1: "Overloaded", 2: "Strained", 3: "Balanced", 4: "Controlled", 5: "Relaxed" },
    self: { 1: "Negative", 2: "Low", 3: "Neutral", 4: "Positive", 5: "Great" },
    connect: { 1: "Isolated", 2: "Distant", 3: "Okay", 4: "Connected", 5: "Deeply Connected" },
    energy: { 1: "Exhausted", 2: "Low", 3: "Okay", 4: "Good", 5: "High" },
    sleep: { 1: "Poor", 2: "Insufficient", 3: "Okay", 4: "Rested", 5: "Excellent" },
    activity: { 1: "Inactive", 2: "Low", 3: "Moderate", 4: "Active", 5: "Energetic" },
    meals: { 1: "Unhealthy", 2: "Poor", 3: "Balanced", 4: "Good", 5: "Optimal" },
    comfort: { 1: "Painful", 2: "Uncomfortable", 3: "Okay", 4: "Good", 5: "Great" },
  };

  const handleSubmit = async () => {
    if (!onSubmit) return;
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      await onSubmit({
        preference,
        mindAnswers,
        bodyAnswers,
        submittedAtISO: new Date().toISOString(),
      });
      setSuccessMsg("✅ Saved!");
    } catch (err) {
      console.error("Submit error:", err);
      setErrorMsg("❌ Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center h-[calc(100vh-80px)] bg-gray-50 p-1">
      <div
        className="rounded-2xl shadow-lg bg-gradient-to-b from-white to-indigo-50 p-2 md:p-3 w-full max-w-md"
        style={{ marginTop: "-1vh" }}
      >
        <div className="mb-1 text-center">
          <p className="text-[10px] text-gray-500">
            {preference === "daily" ? "Daily" : "Weekly"} Check-in
          </p>
          <h3 className="text-base font-semibold text-gray-800">
            {page === 1 ? "Mind Reflections" : "Body Reflections"}
          </h3>
        </div>

        {/* Progress pills */}
        <div className="flex items-center justify-center gap-1 mb-3">
          <span
            className={`h-1.5 w-5 rounded-full ${
              page === 1 ? "bg-indigo-500" : "bg-indigo-200"
            }`}
          />
          <span
            className={`h-1.5 w-5 rounded-full ${
              page === 2 ? "bg-indigo-500" : "bg-indigo-200"
            }`}
          />
        </div>

        {/* Page 1 (Mind) */}
        {page === 1 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-2"
          >
            {mindQuestions.map((q, i) => (
              <RatingSlider
                key={i}
                label={q}
                value={mindAnswers[i]}
                setValue={(val) => {
                  const copy = [...mindAnswers];
                  copy[i] = val;
                  setMindAnswers(copy);
                }}
                meanings={[
                  meanings.calm,
                  meanings.tasks,
                  meanings.stress,
                  meanings.self,
                  meanings.connect,
                ][i]}
              />
            ))}

            <div className="mt-2 flex items-center justify-end gap-2">
              <button
                className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 text-xs hover:bg-gray-200"
                onClick={onCancel}
              >
                Cancel
              </button>
              <button
                className="px-4 py-1.5 rounded-full bg-indigo-500 text-white text-xs shadow hover:bg-indigo-600"
                onClick={() => setPage(2)}
              >
                Next →
              </button>
            </div>
          </motion.div>
        ) : (
          // Page 2 (Body)
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-2"
          >
            {bodyQuestions.map((q, i) => (
              <RatingSlider
                key={i}
                label={q}
                value={bodyAnswers[i]}
                setValue={(val) => {
                  const copy = [...bodyAnswers];
                  copy[i] = val;
                  setBodyAnswers(copy);
                }}
                meanings={[
                  meanings.energy,
                  meanings.sleep,
                  meanings.activity,
                  meanings.meals,
                  meanings.comfort,
                ][i]}
              />
            ))}

            <div className="mt-2 flex items-center justify-between">
              <button
                className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 text-xs hover:bg-gray-200"
                onClick={() => setPage(1)}
              >
                ← Back
              </button>
              <button
                className="px-4 py-1.5 rounded-full bg-emerald-500 text-white text-xs shadow hover:bg-emerald-600"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? "Saving..." : "Submit ✓"}
              </button>
            </div>

            {successMsg && (
              <p className="mt-2 text-xs text-green-600 text-center">{successMsg}</p>
            )}
            {errorMsg && (
              <p className="mt-2 text-xs text-red-600 text-center">{errorMsg}</p>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}