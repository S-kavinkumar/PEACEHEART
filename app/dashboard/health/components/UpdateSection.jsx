"use client";

import { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import UpdateForm from "./UpdateForm";

// ✅ Convert a date → ISO YYYY-MM-DD
const toISODate = (d = new Date()) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString().slice(0, 10);

// ✅ Get start of week (Monday)
const startOfWeek = (date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day + 6) % 7; // Monday as start
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

// ✅ Compare same calendar day
const sameCalendarDay = (a, bISO) => {
  if (!bISO) return false;
  return toISODate(a) === bISO;
};

// ✅ Compare same calendar week
const sameCalendarWeek = (a, bISO) => {
  if (!bISO) return false;
  const b = new Date(bISO);
  return startOfWeek(a).getTime() === startOfWeek(b).getTime();
};

export default function UpdateSection() {
  const [updatePreference, setUpdatePreference] = useState("daily");
  const [lastUpdatedISO, setLastUpdatedISO] = useState(null); // always normalized YYYY-MM-DD
  const [showForm, setShowForm] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  // ✅ Normalize ISO into YYYY-MM-DD
  const normalizeDate = (iso) => {
    if (!iso) return null;
    return toISODate(new Date(iso));
  };

  // ✅ Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/auth/updates/me");
        if (res.ok) {
          const data = await res.json();
          setUpdatePreference(data.preference || "daily");
          setLastUpdatedISO(normalizeDate(data.lastUpdatedISO));
        }
      } catch (err) {
        console.error("Failed to fetch update data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // ✅ Check if already updated
  const alreadyUpdated = useMemo(() => {
    if (!lastUpdatedISO) return false;
    const now = new Date();
    return updatePreference === "daily"
      ? sameCalendarDay(now, lastUpdatedISO)
      : sameCalendarWeek(now, lastUpdatedISO);
  }, [updatePreference, lastUpdatedISO]);

  // ✅ Handle submit
  const handleSubmitForm = async (payload) => {
    try {
      const res = await fetch("/api/auth/updates/me", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to save update");
      const saved = await res.json();

      // ✅ normalize date here
      setLastUpdatedISO(normalizeDate(saved.lastUpdatedISO));
      setUpdatePreference(saved.preference);
      setShowForm(false);
      setJustSubmitted(true);

      // Hide success after 3.5s
      setTimeout(() => setJustSubmitted(false), 3500);

      // ✅ Trigger HealthOverview refresh
      window.dispatchEvent(new Event("healthUpdated"));
    } catch (err) {
      console.error("Submission failed:", err);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-3xl p-10 shadow-md text-center">
        <p className="text-gray-500">Loading your reflection data...</p>
      </div>
    );
  }

  return (
    <div className="relative bg-gradient-to-br from-indigo-50 to-white rounded-3xl p-10 shadow-md text-center space-y-6 overflow-hidden">
      {/* Background glows */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-blue-200/30 blur-3xl" />

      <h2 className="text-2xl font-semibold text-gray-800">Reflections</h2>
      <p className="text-gray-600 max-w-xl mx-auto">
        Share gentle updates. Each small step builds your balance story for both body and mind.
      </p>

      {/* ✅ Success Message */}
      <AnimatePresence>
        {justSubmitted && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mx-auto w-fit rounded-full bg-emerald-50 px-5 py-2 text-emerald-700 text-sm shadow"
          >
            Saved. Thank you for checking in 🌿
          </motion.div>
        )}
      </AnimatePresence>

      {/* ✅ Action Section */}
      {!alreadyUpdated ? (
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowForm(true)}
          className="relative px-8 py-4 rounded-full bg-indigo-500 text-white font-medium shadow-lg hover:bg-indigo-600 transition"
        >
          <span className="relative z-10">Add Your Update</span>
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full border-2 border-indigo-300"
            animate={{ opacity: [0.25, 1, 0.25], scale: [1, 1.08, 1] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.button>
      ) : (
        <div className="px-6 py-3 rounded-full bg-gray-100 text-gray-600 font-medium">
          You’ve already checked in for this {updatePreference}.
          <span className="ml-2 text-gray-500">
            ({lastUpdatedISO ? `Last: ${lastUpdatedISO}` : "No date"})
          </span>
        </div>
      )}

      {/* ✅ Frequency Selector */}
      <div className="flex items-center justify-center gap-4">
        <span className="text-gray-600">Update frequency:</span>
        <select
          className="px-4 py-2 border rounded-full text-gray-700 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          value={updatePreference}
          onChange={async (e) => {
            const pref = e.target.value;
            setUpdatePreference(pref);
            const res = await fetch("/api/auth/updates/me", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ preference: pref }),
            });
            if (res.ok) {
              const updated = await res.json();
              setLastUpdatedISO(normalizeDate(updated.lastUpdatedISO));
            }
          }}
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </select>
      </div>

      {/* ✅ Modal Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/30 backdrop-blur-sm"
              onClick={() => setShowForm(false)}
            />
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ type: "spring", stiffness: 140, damping: 18 }}
              className="relative z-10 w-full max-w-3xl"
            >
              <UpdateForm
                preference={updatePreference}
                onCancel={() => setShowForm(false)}
                onSubmit={handleSubmitForm}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
