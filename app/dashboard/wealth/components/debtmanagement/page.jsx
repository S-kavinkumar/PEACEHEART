"use client";


import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  FaTrophy,
  FaPiggyBank,
  FaInfoCircle,
  FaTrash,
  FaEdit,
  FaRocket,
  FaPlusCircle,
  FaUpload,
  FaDownload,
  FaTimes,
  FaArrowLeft,
} from "react-icons/fa";

const STORAGE_KEY = "protovators_debts_v2";

// --- Helpers ---
function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function currencyINR(n = 0) {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(n);
  } catch {
    return `₹${Math.round(n)}`;
  }
}

// Suggested minimum payment (rule of thumb): 2% of principal or ₹100, whichever is larger
function suggestedMinimumPayment(principal = 0) {
  const p = Math.max(Math.round((principal * 2) / 100), 100);
  return p;
}

// Amortization single-month step
function monthlyRateFromAPR(apr) {
  return apr / 100 / 12;
}
function amortizeOneMonth(balance, apr, payment) {
  if (balance <= 0) return { interestPaid: 0, principalPaid: 0, newBalance: 0 };
  const mRate = monthlyRateFromAPR(apr);
  const interest = +(balance * mRate).toFixed(2);
  const principal = Math.max(0, +(payment - interest).toFixed(2));
  const newBalance = Math.max(0, +(balance - principal).toFixed(2));
  return { interestPaid: interest, principalPaid: principal, newBalance };
}

// Simple planner simulator: given ordered debts & monthlyBudget, simulate months to clear (capped)
function simulatePlan(debts, monthlyBudget, orderedBy = "snowball", maxMonths = 500) {
  if (!debts || debts.length === 0) return { monthsToClear: 0, months: [] };
  // copy and normalize
  const items = debts.map((d) => ({
    id: d.id,
    name: d.name,
    balance: Math.max(0, Number(d.principal)),
    apr: Math.max(0, Number(d.rate)),
    minPayment: Math.max(0, Number(d.minPayment || suggestedMinimumPayment(Number(d.principal)))),
  }));
  if (orderedBy === "snowball") items.sort((a, b) => a.balance - b.balance);
  else items.sort((a, b) => b.apr - a.apr);

  let balances = items.map((i) => i.balance);
  const aprs = items.map((i) => i.apr);
  const mins = items.map((i) => i.minPayment);
  const names = items.map((i) => i.name);

  let active = balances.some((b) => b > 0);
  let month = 0;
  const months = [];

  // handle impossible case: monthlyBudget less than sum(mins) -> can't pay principal but still record interest growth prevention
  if (monthlyBudget < mins.reduce((s, x) => s + x, 0)) {
    // return a warning-like result
    return { monthsToClear: Infinity, months: [], warning: "Monthly budget is less than total minimum payments." };
  }

  while (active && month < maxMonths) {
    month += 1;
    let remaining = monthlyBudget;
    const allocations = new Array(balances.length).fill(0);

    // pay minimums first
    for (let i = 0; i < balances.length; i++) {
      if (balances[i] <= 0) continue;
      const pay = Math.min(mins[i], remaining);
      allocations[i] += pay;
      remaining = +(remaining - pay).toFixed(2);
    }

    // allocate leftover to priority debt (first active in ordered list)
    for (let i = 0; i < balances.length && remaining > 0; i++) {
      if (balances[i] <= 0) continue;
      const extra = Math.min(remaining, balances[i]);
      allocations[i] += extra;
      remaining = +(remaining - extra).toFixed(2);
      break;
    }

    // apply amortization step
    const monthRow = { month, items: [] };
    for (let i = 0; i < balances.length; i++) {
      if (balances[i] <= 0) {
        monthRow.items.push({ name: names[i], before: 0, after: 0, paid: 0, interest: 0 });
        continue;
      }
      const { interestPaid, principalPaid, newBalance } = amortizeOneMonth(balances[i], aprs[i], allocations[i]);
      monthRow.items.push({
        name: names[i],
        before: balances[i],
        paid: +(allocations[i].toFixed(2)),
        interest: interestPaid,
        principal: principalPaid,
        after: newBalance,
      });
      balances[i] = newBalance;
    }

    months.push(monthRow);
    active = balances.some((b) => b > 0);
  }

  return { monthsToClear: active ? Infinity : month, months };
}

// --- Component ---
export default function DebtManagement({ onBackToDashboard }) {
  // load stored debts
  const [debts, setDebts] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw).map(normalizeDebt);
    } catch {
      return [];
    }
  });

  // form state kept as strings to avoid cursor jumping and to allow partial typing
  const [form, setForm] = useState({
    name: "",
    principal: "",
    rate: "",
    minPayment: "",
    dueDate: "",
    category: "Credit Card",
  });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [errors, setErrors] = useState({});
  const [monthlyBudget, setMonthlyBudget] = useState("");
  const [showGlossary, setShowGlossary] = useState(false);
  const [planMode, setPlanMode] = useState("snowball"); // snowball or avalanche
  const [paymentModal, setPaymentModal] = useState(null); // { debtId, type: 'interest' | 'principal' | 'custom' }
  const [paymentAmount, setPaymentAmount] = useState("");
  const fileInputRef = useRef(null);

  // persist
  React.useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(debts));
  }, [debts]);

  // --- validation rules ---
  const MIN_PRINCIPAL = 100; // ₹100 minimum
  const MIN_RATE = 0.01; // 0.01% minimum
  const MAX_RATE = 60; // 60% APR max (practical cap)

  function normalizeDebt(d) {
    return {
      id: d.id || uid("d"),
      name: (d.name || "").toString(),
      principal: Number(d.principal || 0),
      rate: Number(d.rate || 0),
      minPayment: Number(d.minPayment || suggestedMinimumPayment(Number(d.principal || 0))),
      dueDate: d.dueDate || null,
      category: d.category || "Other",
      createdAt: d.createdAt || new Date().toISOString(),
    };
  }

  function validateFormValues(values) {
    const errs = {};
    const name = (values.name || "").trim();
    const principalRaw = values.principal;
    const rateRaw = values.rate;
    const minRaw = values.minPayment;

    // Name
    if (!name) errs.name = "Enter a short name (e.g., 'Card - HDFC').";

    // Principal
    const principal = Number(principalRaw);
    if (!principalRaw || Number.isNaN(principal) || principal <= 0) {
      errs.principal = "Enter a valid principal (> 0).";
    } else if (principal < MIN_PRINCIPAL) {
      errs.principal = `Minimum principal ₹${MIN_PRINCIPAL}.`;
    }

    // Rate
    const rate = Number(rateRaw);
    if (!rateRaw || Number.isNaN(rate) || rate <= 0) {
      errs.rate = "Enter a valid APR (> 0).";
    } else if (rate < MIN_RATE || rate > MAX_RATE) {
      errs.rate = `APR should be between ${MIN_RATE}% and ${MAX_RATE}%.`;
    }

    // Min payment: optional but if provided must be >0 and <= principal
    if (minRaw) {
      const min = Number(minRaw);
      if (Number.isNaN(min) || min < 0) {
        errs.minPayment = "Enter a valid minimum payment (≥ 0).";
      } else if (principalRaw && !Number.isNaN(principal) && min > principal) {
        errs.minPayment = "Minimum payment cannot exceed principal.";
      }
    }

    return errs;
  }

  // CORRECTED: Weighted average APR calculation (principal-weighted)
  const weightedAPR = useMemo(() => {
    if (debts.length === 0) return 0;
    
    const totalPrincipal = debts.reduce((sum, debt) => sum + debt.principal, 0);
    if (totalPrincipal === 0) return 0;
    
    const weightedSum = debts.reduce((sum, debt) => sum + (debt.principal * debt.rate), 0);
    return weightedSum / totalPrincipal;
  }, [debts]);

  // computed totals
  const totals = useMemo(() => {
    const totalPrincipal = debts.reduce((s, d) => s + Number(d.principal || 0), 0);
    const totalMinPayments = debts.reduce((s, d) => s + Number(d.minPayment || 0), 0);
    return { totalPrincipal, weightedAvg: weightedAPR, totalMinPayments };
  }, [debts, weightedAPR]);

  // form helpers
  function setField(name, value) {
    // Clear that field's error when user types
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
    setForm((f) => ({ ...f, [name]: value }));
  }

  function onStartAdd() {
    setForm({
      name: "",
      principal: "",
      rate: "",
      minPayment: "",
      dueDate: "",
      category: "Credit Card",
    });
    setEditingId(null);
    setErrors({});
    setShowForm(true);
    window.setTimeout(() => {
      const el = document.querySelector("#debt-name");
      if (el) el.focus();
    }, 50);
  }

  function onEditDebt(id) {
    const d = debts.find((x) => x.id === id);
    if (!d) return;
    setForm({
      name: d.name,
      principal: String(d.principal),
      rate: String(d.rate),
      minPayment: d.minPayment ? String(d.minPayment) : "",
      dueDate: d.dueDate || "",
      category: d.category || "Other",
    });
    setEditingId(id);
    setErrors({});
    setShowForm(true);
    window.setTimeout(() => {
      const el = document.querySelector("#debt-name");
      if (el) el.focus();
    }, 50);
  }

  function onDeleteDebt(id) {
    if (!confirm("Delete this debt? This cannot be undone.")) return;
    setDebts((prev) => prev.filter((d) => d.id !== id));
  }

  function onSubmitForm(e) {
    e.preventDefault();
    const validation = validateFormValues(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      // focus first error
      const first = Object.keys(validation)[0];
      const el = document.querySelector(`#debt-${first}`);
      if (el) el.focus();
      return;
    }
    // normalize and save
    const principal = +parseFloat(form.principal).toFixed(2);
    const rate = +parseFloat(form.rate).toFixed(2);
    const minPayment =
      form.minPayment && form.minPayment.toString().trim() !== ""
        ? +parseFloat(form.minPayment).toFixed(2)
        : suggestedMinimumPayment(principal);

    const debtObj = normalizeDebt({
      id: editingId || uid("d"),
      name: form.name.trim(),
      principal,
      rate,
      minPayment,
      dueDate: form.dueDate || null,
      category: form.category || "Other",
      createdAt: new Date().toISOString(),
    });

    if (editingId) {
      setDebts((prev) => prev.map((d) => (d.id === editingId ? debtObj : d)));
    } else {
      setDebts((prev) => [...prev, debtObj]);
    }
    setShowForm(false);
    setEditingId(null);
    setForm({
      name: "",
      principal: "",
      rate: "",
      minPayment: "",
      dueDate: "",
      category: "Credit Card",
    });
  }

  // Suggest min payment helper — fills minPayment if empty (does not override typed)
  function onSuggestMin() {
    const pr = Number(form.principal || 0);
    if (!pr || pr <= 0) {
      setErrors((e) => ({ ...e, principal: "Enter principal first to suggest min payment." }));
      return;
    }
    const suggested = suggestedMinimumPayment(pr);
    setForm((f) => ({ ...f, minPayment: String(suggested) }));
    // clear error
    setErrors((prev) => {
      const next = { ...prev };
      delete next.minPayment;
      return next;
    });
  }

  // Quick pay minimums (apply min payment to each debt once)
  function payAllMins() {
    if (!confirm("Apply minimum payments to all debts?")) return;
    setDebts((prev) =>
      prev.map((d) => {
        const paid = Math.min(d.principal, d.minPayment || suggestedMinimumPayment(d.principal));
        return {
          ...d,
          principal: +(d.principal - paid).toFixed(2),
        };
      })
    );
  }

  // Make a payment to a specific debt
  function makePayment(debtId, amount, paymentType) {
    if (!amount || amount <= 0) {
      alert("Please enter a valid payment amount");
      return;
    }
    
    if (!confirm(`Make a ${paymentType} payment of ${currencyINR(amount)}?`)) return;
    
    setDebts((prev) =>
      prev.map((d) => {
        if (d.id !== debtId) return d;
        
        const payment = Math.min(amount, d.principal);
        return {
          ...d,
          principal: +(d.principal - payment).toFixed(2),
        };
      })
    );
    
    setPaymentModal(null);
    setPaymentAmount("");
  }

  // Calculate interest for a specific debt
  function calculateMonthlyInterest(debt) {
    return (debt.principal * debt.rate / 100 / 12).toFixed(2);
  }

  // Pay just the interest on a debt
  function payInterestOnly(debtId) {
    const debt = debts.find(d => d.id === debtId);
    if (!debt) return;
    
    const interestAmount = calculateMonthlyInterest(debt);
    
    if (!confirm(`Pay interest only (${currencyINR(interestAmount)}) for this debt?`)) return;
    
    setDebts((prev) =>
      prev.map((d) => {
        if (d.id !== debtId) return d;
        return {
          ...d,
          principal: +(d.principal).toFixed(2), // No change to principal for interest-only payment
        };
      })
    );
  }

  // Export/Import JSON
  function exportJSON() {
    const payload = JSON.stringify({ debts, exportedAt: new Date().toISOString() }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `debts_export_${new Date().toISOString()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
  
  function importJSONFromFile(evt) {
    const file = evt.target.files?.[0];
    if (!file) return;
    
    if (!confirm("Importing will replace your current debts. Continue?")) {
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (!parsed.debts || !Array.isArray(parsed.debts)) throw new Error("Invalid file format");
        const validated = parsed.debts.map(normalizeDebt);
        setDebts(validated);
        alert("Imported debts successfully");
      } catch (err) {
        alert("Import failed: " + err.message);
      }
    };
    reader.readAsText(file);
    // reset input
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  // Planner simulation using monthlyBudget
  const monthlyBudgetNumber = Number(monthlyBudget || 0);
  const plannerResult = useMemo(() => {
    if (!monthlyBudgetNumber || debts.length === 0) return null;
    return simulatePlan(debts, monthlyBudgetNumber, planMode, 500);
  }, [debts, monthlyBudget, planMode]);

  // Small utility: reset all
  function resetAll() {
    if (!confirm("Reset all debts and clear storage?")) return;
    setDebts([]);
    localStorage.removeItem(STORAGE_KEY);
  }

  // --- Render ---
  return (
    <div className="p-6 max-w-6xl mx-auto">
      <Link className="fixed cursor-pointer top-05 right-7" href="/dashboard/wealth">
      <button className="cursor-pointer font-extrabold text-red-500 bg-blue-100 rounded-xl p-1 px-2 hover:bg-blue-600 hover:text-white">X</button>
      </Link>
      
      {/* Header / Hero */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 items-center">
        <div className="md:col-span-2 bg-gradient-to-r from-indigo-600 to-sky-500 text-white rounded-xl p-6 shadow-lg flex items-center gap-4">
          <div className="p-3 rounded-lg bg-white/20">
            <FaTrophy size={36} />
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-semibold">Debt Management</h1>
                <p className="text-sm opacity-90">
                  Practical tools to add, track and plan debt payoff — no fluff. Start simple, stay consistent.
                </p>
              </div>
              {onBackToDashboard && (
                <button 
                  onClick={onBackToDashboard}
                  className="text-white p-2 rounded-full hover:bg-white/20"
                  title="Back to Dashboard"
                >
                  <FaArrowLeft />
                </button>
              )}
            </div>
            <div className="mt-3 flex gap-3">
              <button
                onClick={() => onStartAdd()}
                className="inline-flex items-center gap-2 bg-white/90 text-indigo-700 px-3 py-2 rounded-md shadow-sm hover:opacity-95"
              >
                <FaPlusCircle /> Add Debt
              </button>

              <button
                onClick={() => payAllMins()}
                disabled={debts.length === 0}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-md shadow-sm ${debts.length ? "bg-white/20 text-white" : "bg-white/10 text-white/70 cursor-not-allowed"}`}
                title="Apply minimum payments to all debts (one-time)"
              >
                Pay Minimums
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-500">Total debt</div>
              <div className="font-semibold text-lg">{currencyINR(totals.totalPrincipal)}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500">Weighted APR</div>
              <div className="font-semibold text-lg">{weightedAPR.toFixed(2)}%</div>
            </div>
            <div>
              <div className="text-xs text-gray-500">Min monthly</div>
              <div className="font-semibold text-lg">{currencyINR(totals.totalMinPayments)}</div>
            </div>
          </div>

          <div className="mt-3 text-xs text-gray-500">
            <b>Note:</b> Weighted APR is calculated by weighting each APR by its principal (correct method).
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {paymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">
                Make Payment - {debts.find(d => d.id === paymentModal.debtId)?.name}
              </h3>
              <button 
                onClick={() => {
                  setPaymentModal(null);
                  setPaymentAmount("");
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <FaTimes />
              </button>
            </div>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Payment Amount (₹)
              </label>
              <input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="w-full p-2 border rounded"
                placeholder="Enter amount"
              />
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => makePayment(paymentModal.debtId, parseFloat(paymentAmount), "custom")}
                className="flex-1 bg-indigo-600 text-white py-2 rounded-md"
              >
                Make Payment
              </button>
              <button
                onClick={() => {
                  setPaymentModal(null);
                  setPaymentAmount("");
                }}
                className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-md"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: debts & form */}
        <div className="lg:col-span-2 space-y-4">
          {/* Empty state when no debts */}
          {debts.length === 0 && !showForm ? (
            <div className="bg-white rounded-xl p-6 shadow text-center">
              <div className="flex items-center justify-center mb-3">
                <FaPiggyBank size={48} className="text-emerald-600" />
              </div>
              <h2 className="text-xl font-semibold">You're debt-free</h2>
              <p className="text-sm text-gray-600 mt-2">
                ✅ Great work. Keep track here if you take on any new debts — this tool keeps everything practical and transparent.
              </p>
              <div className="mt-4">
                <button onClick={onStartAdd} className="px-4 py-2 bg-indigo-600 text-white rounded-md inline-flex gap-2 items-center">
                  <FaPlusCircle /> Add First Debt
                </button>
              </div>
            </div>
          ) : null}

          {/* Form area */}
          {showForm && (
            <form onSubmit={onSubmitForm} className="bg-white rounded-xl p-4 shadow">
              <div className="flex items-start justify-between">
                <h3 className="text-lg font-semibold">{editingId ? "Edit Debt" : "Add Debt"}</h3>
                <button 
                  type="button" 
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setErrors({});
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                <div className="md:col-span-2">
                  <label className="text-xs text-gray-600">Name</label>
                  <input
                    id="debt-name"
                    value={form.name}
                    onChange={(e) => setField("name", e.target.value)}
                    placeholder="e.g. Card - HDFC (use short clear name)"
                    className={`w-full p-2 border rounded ${errors.name ? "border-red-500" : "border-gray-300"}`}
                  />
                  {errors.name && <div className="text-xs text-red-600 mt-1">{errors.name}</div>}
                </div>

                <div>
                  <label className="text-xs text-gray-600">Category <span title="Click for help"><FaInfoCircle className="inline-block ml-1 text-gray-400" /></span></label>
                  <select value={form.category} onChange={(e) => setField("category", e.target.value)} className="w-full p-2 border rounded">
                    <option>Credit Card</option>
                    <option>Personal Loan</option>
                    <option>Education Loan</option>
                    <option>Car Loan</option>
                    <option>Mortgage</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-gray-600">Principal (₹)</label>
                  <input
                    id="debt-principal"
                    value={form.principal}
                    onChange={(e) => setField("principal", e.target.value)}
                    type="number"
                    step="any"
                    min="0"
                    placeholder="e.g. 20000"
                    className={`w-full p-2 border rounded ${errors.principal ? "border-red-500" : "border-gray-300"}`}
                  />
                  {errors.principal && <div className="text-xs text-red-600 mt-1">{errors.principal}</div>}
                </div>

                <div>
                  <label className="text-xs text-gray-600">APR (%)</label>
                  <input
                    id="debt-rate"
                    value={form.rate}
                    onChange={(e) => setField("rate", e.target.value)}
                    type="number"
                    step="any"
                    min="0"
                    placeholder="e.g. 12"
                    className={`w-full p-2 border rounded ${errors.rate ? "border-red-500" : "border-gray-300"}`}
                  />
                  {errors.rate && <div className="text-xs text-red-600 mt-1">{errors.rate}</div>}
                </div>

                <div>
                  <label className="text-xs text-gray-600">Minimum monthly payment (optional)</label>
                  <input
                    id="debt-minPayment"
                    value={form.minPayment}
                    onChange={(e) => setField("minPayment", e.target.value)}
                    type="number"
                    step="any"
                    min="0"
                    placeholder="leave blank to auto-suggest"
                    className={`w-full p-2 border rounded ${errors.minPayment ? "border-red-500" : "border-gray-300"}`}
                  />
                  {errors.minPayment && <div className="text-xs text-red-600 mt-1">{errors.minPayment}</div>}
                  <div className="mt-2">
                    <button type="button" onClick={onSuggestMin} className="text-xs px-2 py-1 bg-gray-100 rounded">
                      Suggest Min Payment
                    </button>
                    <span className="ml-2 text-xs text-gray-500">or leave blank</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-600">Due date (optional)</label>
                  <input
                    id="debt-dueDate"
                    value={form.dueDate}
                    onChange={(e) => setField("dueDate", e.target.value)}
                    type="date"
                    className="w-full p-2 border rounded"
                  />
                </div>

                <div className="md:col-span-3 flex gap-2 mt-2">
                  <button
                    type="submit"
                    className={`px-4 py-2 rounded-md text-white ${Object.keys(validateFormValues(form)).length === 0 ? "bg-indigo-600" : "bg-indigo-300 cursor-not-allowed"}`}
                    disabled={Object.keys(validateFormValues(form)).length > 0}
                  >
                    {editingId ? "Save changes" : "Add debt"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingId(null);
                      setErrors({});
                    }}
                    className="px-4 py-2 rounded-md border"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Debt list */}
          {debts.length > 0 && (
            <div className="bg-white rounded-xl p-4 shadow">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold">Debts</h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => exportJSON()}
                    className="px-3 py-1 rounded bg-gray-100 flex items-center gap-2"
                    title="Export debts as JSON"
                  >
                    <FaDownload /> Export
                  </button>
                  <label className="px-3 py-1 rounded bg-gray-100 flex items-center gap-2 cursor-pointer">
                    <FaUpload /> Import
                    <input ref={fileInputRef} onChange={importJSONFromFile} type="file" accept="application/json" className="hidden" />
                  </label>
                  <button onClick={() => resetAll()} className="px-3 py-1 rounded bg-red-100 text-red-700">
                    Reset
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm table-auto">
                  <thead>
                    <tr className="text-left text-xs text-gray-500">
                      <th className="p-2">Name</th>
                      <th className="p-2 text-right">Balance</th>
                      <th className="p-2 text-right">APR</th>
                      <th className="p-2 text-right">Min</th>
                      <th className="p-2 text-right">Monthly Interest</th>
                      <th className="p-2 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {debts.map((d) => (
                      <tr key={d.id} className="border-t">
                        <td className="p-2">{d.name}</td>
                        <td className="p-2 text-right">{currencyINR(d.principal)}</td>
                        <td className="p-2 text-right">{d.rate}%</td>
                        <td className="p-2 text-right">{currencyINR(d.minPayment)}</td>
                        <td className="p-2 text-right">{currencyINR(calculateMonthlyInterest(d))}</td>
                        <td className="p-2 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button 
                              onClick={() => payInterestOnly(d.id)}
                              className="text-blue-600 text-xs p-1 border border-blue-200 rounded"
                              title="Pay interest only"
                            >
                              Interest
                            </button>
                            <button 
                              onClick={() => {
                                setPaymentModal({ debtId: d.id, type: 'custom' });
                                setPaymentAmount("");
                              }}
                              className="text-green-600 text-xs p-1 border border-green-200 rounded"
                              title="Make a payment"
                            >
                              Pay
                            </button>
                            <button onClick={() => onEditDebt(d.id)} className="text-indigo-600" title="Edit">
                              <FaEdit />
                            </button>
                            <button onClick={() => onDeleteDebt(d.id)} className="text-red-600" title="Delete">
                              <FaTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right column: planner, strategies, glossary */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl p-4 shadow">
            <h4 className="font-semibold mb-2">Planner</h4>
            <div className="text-sm text-gray-600 mb-2">Enter how much you can pay toward debts each month (total).</div>
            <div className="flex gap-2 items-center">
              <input
                value={monthlyBudget}
                onChange={(e) => setMonthlyBudget(e.target.value)}
                type="number"
                step="any"
                min="0"
                placeholder="₹ / month"
                className="p-2 border rounded w-full"
              />
              <div className="text-xs text-gray-500">Min total: {currencyINR(totals.totalMinPayments)}</div>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={() => setPlanMode("snowball")}
                className={`px-3 py-2 rounded ${planMode === "snowball" ? "bg-indigo-600 text-white" : "bg-gray-100"}`}
              >
                Snowball
              </button>
              <button
                onClick={() => setPlanMode("avalanche")}
                className={`px-3 py-2 rounded ${planMode === "avalanche" ? "bg-indigo-600 text-white" : "bg-gray-100"}`}
              >
                Avalanche
              </button>
            </div>

            <div className="mt-3 text-sm">
              {plannerResult ? (
                plannerResult.warning ? (
                  <div className="text-red-600">{plannerResult.warning}</div>
                ) : plannerResult.monthsToClear === Infinity ? (
                  <div>Simulation exceeded limit — increase budget or check inputs.</div>
                ) : (
                  <div>
                    Estimated months to clear (simulation):{" "}
                    <span className="font-semibold">{plannerResult.monthsToClear}</span>
                  </div>
                )
              ) : (
                <div className="text-gray-500">Enter budget to see estimated payoff time.</div>
              )}
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow">
            <h4 className="font-semibold mb-2">Strategy (practical)</h4>
            <div className="text-sm text-gray-600 mb-2">
              <b>Snowball</b> — pay smallest balances first (motivational). <br />
              <b>Avalanche</b> — pay highest APR first (saves interest).
            </div>

            <div className="grid grid-cols-1 gap-2">
              <div className="bg-gray-50 p-3 rounded">
                <div className="text-xs text-gray-500">Snowball order</div>
                {debts.length === 0 ? <div className="text-sm text-gray-500">No debts</div> : null}
                <ol className="list-decimal ml-5 mt-2 text-sm">
                  {[...debts]
                    .sort((a, b) => a.principal - b.principal)
                    .map((d) => (
                      <li key={d.id}>
                        {d.name} — {currencyINR(d.principal)} @ {d.rate}%
                      </li>
                    ))}
                </ol>
              </div>

              <div className="bg-gray-50 p-3 rounded">
                <div className="text-xs text-gray-500">Avalanche order</div>
                <ol className="list-decimal ml-5 mt-2 text-sm">
                  {[...debts]
                    .sort((a, b) => b.rate - a.rate)
                    .map((d) => (
                      <li key={d.id}>
                        {d.name} — {currencyINR(d.principal)} @ {d.rate}%
                      </li>
                    ))}
                </ol>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold">Glossary</h4>
              <button onClick={() => setShowGlossary((s) => !s)} className="text-xs text-gray-600">
                {showGlossary ? "Hide" : "Show"}
              </button>
            </div>
            {showGlossary ? (
              <div className="mt-2 text-sm text-gray-600 space-y-2">
                <div>
                  <b>Principal</b>: the current outstanding amount you owe for that debt.
                </div>
                <div>
                  <b>APR</b>: Annual Percentage Rate — the yearly cost of borrowing, expressed as a percent.
                </div>
                <div>
                  <b>Minimum Payment</b>: the least you should pay monthly to keep account current. Paying only minimums prolongs payoff.
                </div>
                <div>
                  <b>Weighted APR</b>: overall interest rate weighted by principal. It gives the effective average rate across debts.
                </div>
              </div>
            ) : (
              <div className="mt-2 text-sm text-gray-500">Click Show to expand short definitions.</div>
            )}
          </div>

          <div className="bg-white p-3 rounded-xl shadow text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <FaRocket />
              <div>
                Tip: keep one emergency buffer before paying everything aggressively. This protects against unexpected expenses.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}