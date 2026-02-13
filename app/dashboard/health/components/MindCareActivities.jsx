"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaWind,
  FaLeaf,
  FaHeart,
  FaBrain,
  FaMoon,
  FaBalanceScale,
  FaUsers,
  FaChartLine,
  FaSmile,
  FaBolt,
  FaTimes,
  FaPlay,
  FaRedoAlt,
} from "react-icons/fa";

/* ----------------------- REUSABLE MODAL ----------------------- */
function ActivityModal({ activity, onClose }) {
  const [step, setStep] = useState(-1);

  const reset = () => setStep(-1);
  const steps = activity.steps;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          className="bg-white rounded-3xl shadow-xl max-w-md w-full p-6 relative"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
          >
            <FaTimes size={20} />
          </button>

          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-2 text-lg font-semibold text-gray-800">
              <div className="p-2 bg-gray-100 rounded-full shadow">{activity.icon}</div>
              {activity.title}
            </div>
            <p className="text-gray-600 text-sm max-w-sm mx-auto">{activity.desc}</p>

            {step === -1 ? (
              <button
                onClick={() => setStep(0)}
                className="px-6 py-2 bg-indigo-500 text-white rounded-full flex items-center gap-2 hover:bg-indigo-600 shadow mx-auto"
              >
                <FaPlay /> Start
              </button>
            ) : (
              <>
                <p className="text-gray-700 font-medium min-h-[60px] flex items-center justify-center">
                  {steps[step]}
                </p>
                <div className="flex justify-center gap-4">
                  <button
                    onClick={() => setStep((s) => Math.min(s + 1, steps.length - 1))}
                    disabled={step === steps.length - 1}
                    className={`px-6 py-2 rounded-full shadow text-white ${
                      step === steps.length - 1
                        ? "bg-gray-400"
                        : "bg-indigo-500 hover:bg-indigo-600"
                    }`}
                  >
                    {step === steps.length - 1 ? "Done ✅" : "Next"}
                  </button>
                  <button
                    onClick={reset}
                    className="px-4 py-2 bg-gray-300 rounded-full flex items-center gap-2 hover:bg-gray-400"
                  >
                    <FaRedoAlt /> Reset
                  </button>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ----------------------- MAIN CONTAINER ----------------------- */
export default function MindCareHub() {
  const [active, setActive] = useState(null);

  const sections = [
    {
      name: "Health",
      color: "from-green-50 to-green-100",
      activities: [
        {
          title: "Breathing Flow",
          desc: "Inhale, hold, exhale cycle.",
          icon: <FaWind className="w-6 h-6 text-green-600" />,
          steps: [
            "Inhale deeply for 4 seconds.",
            "Hold your breath for 4 seconds.",
            "Exhale slowly for 4 seconds.",
            "Repeat 4 times.",
            "Notice the calm settling in.",
          ],
        },
        {
          title: "Energy Boost",
          desc: "Quick stretch & posture reset.",
          icon: <FaBolt className="w-6 h-6 text-green-600" />,
          steps: [
            "Stand tall, roll shoulders back.",
            "Stretch arms up and breathe.",
            "Touch toes slowly.",
            "Shake out tension.",
            "Smile — body and mind align.",
          ],
        },
      ],
    },
    {
      name: "Relationships",
      color: "from-pink-50 to-pink-100",
      activities: [
        {
          title: "Time Investment Guide",
          desc: "Ensure quality time with loved ones.",
          icon: <FaHeart className="w-6 h-6 text-pink-600" />,
          steps: [
            "Step 1: Count the hours spent with your partner this week.",
            "Step 2: If it's under 7h, schedule more time together.",
            "Step 3: Choose small rituals (walks, dinners, conversations).",
            "Tip: Consistency matters more than grand gestures.",
          ],
        },
        {
          title: "Conflict Reset",
          desc: "Handle arguments with empathy.",
          icon: <FaUsers className="w-6 h-6 text-pink-600" />,
          steps: [
            "Pause before reacting. Breathe.",
            "Acknowledge your partner’s feelings without judgment.",
            "Say: ‘I hear you, and I want to understand.’",
            "Offer one solution or compromise.",
            "Tip: Validation heals faster than proving you're right.",
          ],
        },
      ],
    },
    
    {
      name: "Wealth & Productivity",
      color: "from-yellow-50 to-yellow-100",
      activities: [
        {
          title: "Expense Awareness",
          desc: "Check your last 3 spends.",
          icon: <FaBalanceScale className="w-6 h-6 text-yellow-600" />,
          steps: [
            "Look at your last 3 purchases.",
            "Ask: Was it a need or a want?",
            "If want: could you delay it next time?",
            "Set small saving aside today.",
          ],
        },
        {
          title: "Time Audit",
          desc: "Track where your hours go.",
          icon: <FaChartLine className="w-6 h-6 text-yellow-600" />,
          steps: [
            "Think about yesterday.",
            "List top 3 activities that consumed time.",
            "Were they aligned with your goals?",
            "Plan one swap: replace distraction with growth.",
          ],
        },
      ],
    },
    {
      name: "Overthinking & Focus",
      color: "from-indigo-50 to-indigo-100",
      activities: [
        {
          title: "Clear Mind Reset",
          desc: "Ground yourself instantly.",
          icon: <FaBrain className="w-6 h-6 text-indigo-600" />,
          steps: [
            "Close your eyes for 10 seconds.",
            "Notice 1 sound, 1 thing you feel, 1 thing you see.",
            "Take a slow deep breath.",
            "Say: ‘I am present. I am safe.’",
          ],
        },
        {
          title: "Single-Task Focus",
          desc: "Beat overwhelm.",
          icon: <FaSmile className="w-6 h-6 text-indigo-600" />,
          steps: [
            "Pick just ONE task.",
            "Set a 25-minute timer.",
            "Work only on that.",
            "Take 5-minute break.",
            "Repeat 3 times, then longer rest.",
          ],
        },
      ],
    },
    {
      name: "Sleep & Recovery",
      color: "from-purple-50 to-purple-100",
      activities: [
        {
          title: "Digital Sunset",
          desc: "Calm your brain before bed.",
          icon: <FaMoon className="w-6 h-6 text-purple-600" />,
          steps: [
            "Turn off screens 30 minutes before bed.",
            "Dim lights, lower sounds.",
            "Sip warm water or tea.",
            "Breathe deeply lying down.",
            "Say one gratitude before sleep.",
          ],
        },
      ],
    },
  ];

  return (
    <div className="space-y-12">
      <div className="text-center">
        <h2 className="text-3xl font-semibold text-gray-800">Mind Care Hub</h2>
        <p className="text-gray-600 mt-2 max-w-xl mx-auto">
          Guided practices for mental wellness, relationships, health, wealth, and focus.
        </p>
      </div>

      {sections.map((section, si) => (
        <div key={si} className="space-y-6">
          <h3 className="text-xl font-semibold text-gray-700">{section.name}</h3>
          <div className="grid md:grid-cols-3 gap-6">
            {section.activities.map((a, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.02 }}
                onClick={() => setActive(a)}
                className={`rounded-3xl p-6 shadow-md bg-gradient-to-br ${section.color} flex flex-col items-center gap-4 cursor-pointer`}
              >
                <div className="flex items-center gap-2 text-lg font-semibold text-gray-800">
                  <div className="p-2 bg-white rounded-full shadow">{a.icon}</div>
                  {a.title}
                </div>
                <p className="text-gray-600 text-sm text-center">{a.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      ))}

      {active && <ActivityModal activity={active} onClose={() => setActive(null)} />}
    </div>
  );
}