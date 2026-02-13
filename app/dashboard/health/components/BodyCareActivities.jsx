"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FaTint,
  FaWalking,
  FaBed,
  FaRedoAlt,
  FaPlay,
  FaEye,
  FaRegClock,
  FaRunning,
  FaChair,
  FaSpa,
} from "react-icons/fa";

/* ---------------- Helper Timer Hook ---------------- */
function useTimer(initial) {
  const [time, setTime] = useState(initial);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    let interval;
    if (running && time > 0) {
      interval = setInterval(() => setTime((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [running, time]);

  const start = () => setRunning(true);
  const reset = () => {
    setRunning(false);
    setTime(initial);
  };

  return { time, running, start, reset };
}

/* ---------------- Activity Components ---------------- */
function GentleStretchHydration() {
  const steps = [
    "Stand up slowly and roll shoulders 3 times.",
    "Stretch arms overhead, inhale deeply.",
    "Take 3 deep belly breaths.",
    "Drink a glass of water slowly.",
  ];
  const [step, setStep] = useState(-1);
  const reset = () => setStep(-1);

  return (
    <div className="text-center space-y-4">
      {step === -1 ? (
        <button
          onClick={() => setStep(0)}
          className="px-6 py-2 bg-green-500 text-white rounded-full flex items-center gap-2 hover:bg-green-600 shadow"
        >
          <FaPlay /> Start
        </button>
      ) : (
        <>
          <p className="text-gray-700 font-medium">{steps[step]}</p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setStep((s) => Math.min(s + 1, steps.length - 1))}
              disabled={step === steps.length - 1}
              className={`px-6 py-2 rounded-full shadow text-white ${
                step === steps.length - 1
                  ? "bg-gray-400"
                  : "bg-green-500 hover:bg-green-600"
              }`}
            >
              {step === steps.length - 1 ? "Done 💧" : "Next"}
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
  );
}

function CalmWalk() {
  const steps = [
    "Stand up and put away your phone.",
    "Walk slowly, sync steps with breathing.",
    "Notice 3 things you see, 3 you hear.",
    "Continue walking for 5–10 minutes.",
  ];
  const [step, setStep] = useState(-1);
  const reset = () => setStep(-1);

  return (
    <div className="text-center space-y-4">
      {step === -1 ? (
        <button
          onClick={() => setStep(0)}
          className="px-6 py-2 bg-teal-500 text-white rounded-full flex items-center gap-2 hover:bg-teal-600 shadow"
        >
          <FaPlay /> Start
        </button>
      ) : (
        <>
          <p className="text-gray-700 font-medium">{steps[step]}</p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setStep((s) => Math.min(s + 1, steps.length - 1))}
              disabled={step === steps.length - 1}
              className={`px-6 py-2 rounded-full shadow text-white ${
                step === steps.length - 1
                  ? "bg-gray-400"
                  : "bg-teal-500 hover:bg-teal-600"
              }`}
            >
              {step === steps.length - 1 ? "Done 🚶" : "Next"}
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
  );
}

function RecoveryRest() {
  const steps = [
    "Lie down in a comfortable position.",
    "Close eyes, relax shoulders and jaw.",
    "Hands on belly, take 5 slow breaths.",
    "Stay still for 10 minutes, no phone.",
  ];
  const [step, setStep] = useState(-1);
  const reset = () => setStep(-1);

  return (
    <div className="text-center space-y-4">
      {step === -1 ? (
        <button
          onClick={() => setStep(0)}
          className="px-6 py-2 bg-orange-500 text-white rounded-full flex items-center gap-2 hover:bg-orange-600 shadow"
        >
          <FaPlay /> Start
        </button>
      ) : (
        <>
          <p className="text-gray-700 font-medium">{steps[step]}</p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setStep((s) => Math.min(s + 1, steps.length - 1))}
              disabled={step === steps.length - 1}
              className={`px-6 py-2 rounded-full shadow text-white ${
                step === steps.length - 1
                  ? "bg-gray-400"
                  : "bg-orange-500 hover:bg-orange-600"
              }`}
            >
              {step === steps.length - 1 ? "Done 🛏️" : "Next"}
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
  );
}

function EyeRelax() {
  const timer = useTimer(20);
  return (
    <div className="text-center space-y-4">
      {!timer.running ? (
        <button
          onClick={timer.start}
          className="px-6 py-2 bg-blue-500 text-white rounded-full flex items-center gap-2 hover:bg-blue-600 shadow"
        >
          <FaEye /> Start 20s Blink + Focus
        </button>
      ) : (
        <>
          <p className="text-gray-700 font-medium">
            Look 20 feet away & blink slowly. Time: {timer.time}s
          </p>
          <button
            onClick={timer.reset}
            className="px-4 py-2 bg-gray-300 rounded-full flex items-center gap-2 hover:bg-gray-400"
          >
            <FaRedoAlt /> Reset
          </button>
        </>
      )}
    </div>
  );
}

function PowerNap() {
  const timer = useTimer(300);
  return (
    <div className="text-center space-y-4">
      {!timer.running ? (
        <button
          onClick={timer.start}
          className="px-6 py-2 bg-purple-500 text-white rounded-full flex items-center gap-2 hover:bg-purple-600 shadow"
        >
          <FaBed /> Start 5-min Nap
        </button>
      ) : (
        <>
          <p className="text-gray-700 font-medium">
            Rest deeply. Remaining: {timer.time}s
          </p>
          <button
            onClick={timer.reset}
            className="px-4 py-2 bg-gray-300 rounded-full flex items-center gap-2 hover:bg-gray-400"
          >
            <FaRedoAlt /> Reset
          </button>
        </>
      )}
    </div>
  );
}

function QuickMobility() {
  const steps = [
    "Neck rolls – 3 circles each way.",
    "Shoulder shrugs – 10 times.",
    "Torso twist left/right – 5 times.",
    "Ankle circles – 5 each foot.",
  ];
  const [step, setStep] = useState(-1);
  const reset = () => setStep(-1);

  return (
    <div className="text-center space-y-4">
      {step === -1 ? (
        <button
          onClick={() => setStep(0)}
          className="px-6 py-2 bg-pink-500 text-white rounded-full flex items-center gap-2 hover:bg-pink-600 shadow"
        >
          <FaRunning /> Start
        </button>
      ) : (
        <>
          <p className="text-gray-700 font-medium">{steps[step]}</p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setStep((s) => Math.min(s + 1, steps.length - 1))}
              disabled={step === steps.length - 1}
              className={`px-6 py-2 rounded-full shadow text-white ${
                step === steps.length - 1
                  ? "bg-gray-400"
                  : "bg-pink-500 hover:bg-pink-600"
              }`}
            >
              {step === steps.length - 1 ? "Done 🌀" : "Next"}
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
  );
}

function DeskDecompress() {
  const steps = [
    "Sit upright, feet flat on ground.",
    "Interlace fingers, stretch arms overhead.",
    "Lean side to side slowly.",
    "Roll shoulders back 5 times.",
  ];
  const [step, setStep] = useState(-1);
  const reset = () => setStep(-1);

  return (
    <div className="text-center space-y-4">
      {step === -1 ? (
        <button
          onClick={() => setStep(0)}
          className="px-6 py-2 bg-indigo-500 text-white rounded-full flex items-center gap-2 hover:bg-indigo-600 shadow"
        >
          <FaChair /> Start
        </button>
      ) : (
        <>
          <p className="text-gray-700 font-medium">{steps[step]}</p>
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
              {step === steps.length - 1 ? "Done 🪑" : "Next"}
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
  );
}

function EveningRelax() {
  const steps = [
    "Sit or lie in a quiet place.",
    "Close eyes, inhale for 4 sec, exhale for 6 sec.",
    "Do this for 2 minutes.",
    "End by scanning body from head to toe.",
  ];
  const [step, setStep] = useState(-1);
  const reset = () => setStep(-1);

  return (
    <div className="text-center space-y-4">
      {step === -1 ? (
        <button
          onClick={() => setStep(0)}
          className="px-6 py-2 bg-red-500 text-white rounded-full flex items-center gap-2 hover:bg-red-600 shadow"
        >
          <FaSpa /> Start
        </button>
      ) : (
        <>
          <p className="text-gray-700 font-medium">{steps[step]}</p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setStep((s) => Math.min(s + 1, steps.length - 1))}
              disabled={step === steps.length - 1}
              className={`px-6 py-2 rounded-full shadow text-white ${
                step === steps.length - 1
                  ? "bg-gray-400"
                  : "bg-red-500 hover:bg-red-600"
              }`}
            >
              {step === steps.length - 1 ? "Done 🌙" : "Next"}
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
  );
}

/* ---------------- Main Container ---------------- */
export default function BodyCareActivities() {
  const activities = [
    {
      stage: "Gentle Stretch + Hydration",
      desc: "Restore energy with stretches and mindful drinking.",
      color: "from-green-50 to-green-100",
      icon: <FaTint className="w-6 h-6 text-green-600" />,
      component: <GentleStretchHydration />,
    },
    {
      stage: "Calm Walk",
      desc: "5–10 min slow mindful walk.",
      color: "from-teal-50 to-teal-100",
      icon: <FaWalking className="w-6 h-6 text-teal-600" />,
      component: <CalmWalk />,
    },
    {
      stage: "Recovery Rest",
      desc: "Deep relaxation reset.",
      color: "from-orange-50 to-orange-100",
      icon: <FaBed className="w-6 h-6 text-orange-600" />,
      component: <RecoveryRest />,
    },
    {
      stage: "Eye Relaxation",
      desc: "20-second 20-ft gaze + blink routine.",
      color: "from-blue-50 to-blue-100",
      icon: <FaEye className="w-6 h-6 text-blue-600" />,
      component: <EyeRelax />,
    },
    {
      stage: "Power Nap",
      desc: "Recharge with a 5-minute nap.",
      color: "from-purple-50 to-purple-100",
      icon: <FaBed className="w-6 h-6 text-purple-600" />,
      component: <PowerNap />,
    },
    {
      stage: "Quick Mobility Reset",
      desc: "Simple movements for neck, shoulders, torso, ankles.",
      color: "from-pink-50 to-pink-100",
      icon: <FaRunning className="w-6 h-6 text-pink-600" />,
      component: <QuickMobility />,
    },
    {
      stage: "Desk Decompression",
      desc: "Counter desk posture with stretches.",
      color: "from-indigo-50 to-indigo-100",
      icon: <FaChair className="w-6 h-6 text-indigo-600" />,
      component: <DeskDecompress />,
    },
    {
      stage: "Evening Relaxation",
      desc: "Breathing + body scan before rest.",
      color: "from-red-50 to-red-100",
      icon: <FaSpa className="w-6 h-6 text-red-600" />,
      component: <EveningRelax />,
    },
  ];

  return (
    <div className="space-y-10">
      {/* Section Heading */}
      <div className="text-center">
        <h2 className="text-3xl font-semibold text-gray-800">Body Care Practices</h2>
        <p className="text-gray-600 mt-2 max-w-xl mx-auto">
          Guided routines to restore energy, release tension, and nurture your
          body anytime in the day.
        </p>
      </div>

      {/* Activities Grid */}
      <div className="grid md:grid-cols-3 gap-8">
        {activities.map((a, i) => (
          <motion.div
            key={i}
            whileHover={{ scale: 1.02 }}
            className={`rounded-3xl p-6 shadow-md bg-gradient-to-br ${a.color} flex flex-col items-center gap-6`}
          >
            <div className="flex items-center gap-2 text-lg font-semibold text-gray-800">
              <div className="p-2 bg-white rounded-full shadow">{a.icon}</div>
              {a.stage}
            </div>
            <p className="text-gray-600 text-sm">{a.desc}</p>
            {a.component}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
