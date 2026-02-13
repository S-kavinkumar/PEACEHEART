"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  FaPlus,
  FaPen,
  FaTrash,
  FaPause,
  FaPlay,
  FaChevronDown,
  FaChevronUp,
  FaCheckCircle,
  FaExclamationTriangle,
  FaArrowLeft,
  FaEllipsisV,
  FaUndo,
  FaTimes,
  FaMoneyBillWave,
  FaChartPie,
  FaStream,
 
} from "react-icons/fa";

// Mock data — replace with API later
const initialSources = [
  {
    id: "src_1",
    name: "Full-Time Job",
    type: "fixed",
    category: "active",
    amount: 520000,
    frequency: "monthly",
    currency: "INR",
    status: "active",
    startDate: "2023-01-15",
    notes: "Base salary + annual bonus projection.",
    color: "bg-indigo-500",
  },
  {
    id: "src_2",
    name: "Freelance Design Projects",
    type: "variable",
    category: "active",
    amount: 120000,
    frequency: "monthly",
    currency: "INR",
    status: "active",
    startDate: "2023-06-01",
    notes: "Client projects vary month-to-month. Average based on last 6 months.",
    color: "bg-purple-500",
  },
  {
    id: "src_3",
    name: "Dividend Stocks Portfolio",
    type: "fixed",
    category: "passive",
    amount: 30000,
    frequency: "monthly",
    currency: "INR",
    status: "paused",
    startDate: "2022-03-10",
    notes: "Paused reinvestment due to market conditions. Collecting cash dividends.",
    color: "bg-green-500",
  },
];

// Currency symbols mapping
const currencySymbols = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£"
};

// Main Component
export default function SourcesSection() {
  const [sources, setSources] = useState(initialSources);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSource, setEditingSource] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [toast, setToast] = useState(null);
  const [lastDeleted, setLastDeleted] = useState(null);

  // Filter sources for display
  const activeSources = sources.filter((s) => s.status === "active");
  const pausedSources = sources.filter((s) => s.status === "paused");
  const hasSources = sources.filter(s => s.status !== 'deleted').length > 0;

  // Calculate insights for the summary cards
  const totalMonthly = activeSources.reduce((sum, src) => sum + src.amount, 0);
  const fixedTotal = activeSources
    .filter((s) => s.type === "fixed")
    .reduce((sum, s) => sum + s.amount, 0);
  const fixedPercent = totalMonthly ? Math.round((fixedTotal / totalMonthly) * 100) : 0;
  const passiveTotal = activeSources
    .filter((s) => s.category === "passive")
    .reduce((sum, s) => sum + s.amount, 0);

  // Get currency symbol for display
  const currencySymbol = sources.length > 0 ? currencySymbols[sources[0].currency] || sources[0].currency : "₹";

  // Handlers
  const handleSave = (formData) => {
    if (editingSource) {
      setSources((prev) =>
        prev.map((s) =>
          s.id === editingSource.id ? { ...s, ...formData } : s
        )
      );
      setToast({ message: `"${formData.name}" updated successfully.`, type: "success" });
    } else {
      const newSource = {
        ...formData,
        id: `src_${Date.now()}`,
        status: "active",
      };
      setSources((prev) => [...prev, newSource]);
      setToast({ message: `"${formData.name}" has been added.`, type: "success" });
    }
    setIsFormOpen(false);
    setEditingSource(null);
  };

  const handleDelete = (id) => {
    const sourceToDelete = sources.find((s) => s.id === id);
    if (!sourceToDelete) return;

    setLastDeleted(sourceToDelete);
    setSources((prev) => prev.filter((s) => s.id !== id));
    setToast({
      message: `${sourceToDelete.name} deleted.`,
      type: "delete",
      action: () => handleUndoDelete(sourceToDelete),
    });
  };

  const handleUndoDelete = (sourceToRestore) => {
    if (!sourceToRestore) return;
    setSources((prev) => [...prev, sourceToRestore].sort((a, b) => a.id.localeCompare(b.id)));
    setToast({ message: `${sourceToRestore.name} has been restored.`, type: 'success' });
    setLastDeleted(null);
  };

  const handleTogglePause = (id) => {
    setSources((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const newStatus = s.status === "active" ? "paused" : "active";
          setToast({ message: `"${s.name}" is now ${newStatus}.`, type: 'success' });
          return { ...s, status: newStatus };
        }
        return s;
      })
    );
  };

  const openEditForm = (source) => {
    setEditingSource(source);
    setIsFormOpen(true);
  };

  // Auto-dismiss toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <Link
              href="/dashboard/wealth"
              className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 transition-colors mb-2"
            >
              <FaArrowLeft />
              Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Income Sources</h1>
            <p className="text-gray-600 mt-1">
              Track, manage, and analyze all your streams of income.
            </p>
          </div>
          <button
            onClick={() => {
              setEditingSource(null);
              setIsFormOpen(true);
            }}
            className="mt-4 sm:mt-0 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-5 rounded-xl flex items-center gap-2 transition-all shadow-md hover:shadow-lg"
          >
            <FaPlus />
            Add New Source
          </button>
        </div>

        {/* Insight Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <InsightCard icon={FaMoneyBillWave} title="Total Monthly Income" value={`${currencySymbol}${totalMonthly.toLocaleString()}`} detail="From all active sources" />
            <InsightCard icon={FaStream} title="Active Sources" value={activeSources.length} detail={`${pausedSources.length} paused`} />
            <InsightCard icon={FaChartPie} title="Fixed Income" value={`${fixedPercent}%`} detail="of your total monthly income">
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: `${fixedPercent}%` }}></div>
                </div>
            </InsightCard>
            <InsightCard icon={FaMoneyBillWave} title="Passive Income" value={`${currencySymbol}${passiveTotal.toLocaleString()}`} detail="Earning while you sleep" />
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
          {hasSources ? (
            <>
              {/* Active Sources */}
              {activeSources.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <FaCheckCircle className="text-green-500" />
                    Active Sources
                  </h2>
                  <div className="space-y-4">
                    {activeSources.map((source) => (
                      <IncomeSourceCard
                        key={source.id}
                        source={source}
                        currencySymbol={currencySymbol}
                        onEdit={() => openEditForm(source)}
                        onPause={() => handleTogglePause(source.id)}
                        onDelete={() => handleDelete(source.id)}
                        isExpanded={expandedId === source.id}
                        onToggleExpand={() =>
                          setExpandedId(expandedId === source.id ? null : source.id)
                        }
                      />
                    ))}
                  </div>
                </div>
              )}
              {/* Paused Sources */}
              {pausedSources.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <FaPause className="text-amber-500" />
                    Paused Sources
                  </h2>
                  <div className="space-y-4">
                    {pausedSources.map((source) => (
                      <IncomeSourceCard
                        key={source.id}
                        source={source}
                        currencySymbol={currencySymbol}
                        onEdit={() => openEditForm(source)}
                        onResume={() => handleTogglePause(source.id)}
                        onDelete={() => handleDelete(source.id)}
                        isExpanded={expandedId === source.id}
                        onToggleExpand={() =>
                          setExpandedId(expandedId === source.id ? null : source.id)
                        }
                      />
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            // Empty State
            <div className="text-center py-16">
              <FaExclamationTriangle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-800 mb-2">
                No Income Sources Found
              </h2>
              <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                It looks like you haven't added any income streams yet. Let's get started!
              </p>
              <button
                onClick={() => setIsFormOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-md hover:shadow-lg"
              >
                Add Your First Source
              </button>
            </div>
          )}
        </div>

        {/* Toast Notification */}
        {toast && <Toast notification={toast} onDismiss={() => setToast(null)} />}
        
        {/* Form Modal */}
        {isFormOpen && (
          <IncomeSourceForm
            initialData={editingSource}
            onSave={handleSave}
            onCancel={() => {
              setIsFormOpen(false);
              setEditingSource(null);
            }}
          />
        )}
      </div>
    </div>
  );
}

// Insight Card Component
function InsightCard({ icon: Icon, title, value, detail, children }) {
    return (
        <div className="bg-white p-5 rounded-2xl shadow-md border border-gray-100 flex flex-col">
            <div className="flex items-center gap-4">
                <div className="bg-indigo-100 text-indigo-600 rounded-full p-3">
                    <Icon className="w-6 h-6" />
                </div>
                <div>
                    <h3 className="text-sm font-medium text-gray-500">{title}</h3>
                    <p className="text-2xl font-bold text-gray-900">{value}</p>
                </div>
            </div>
            {detail && <p className="text-sm text-gray-500 mt-2">{detail}</p>}
            {children}
        </div>
    );
}

// Income Source Card Component
function IncomeSourceCard({
  source,
  currencySymbol,
  onEdit,
  onPause,
  onResume,
  onDelete,
  isExpanded,
  onToggleExpand,
}) {
  const isPaused = source.status === "paused";
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      className={`border rounded-2xl transition-all duration-300 ${
        isPaused
          ? "bg-amber-50 border-amber-200 opacity-75"
          : "bg-white border-gray-200"
      } hover:shadow-xl hover:border-indigo-300`}
    >
      <div className="p-4">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-4">
            <div
              className={`w-4 h-4 rounded-full flex-shrink-0 ${source.color}`}
              title={source.category === "active" ? "Active Income" : "Passive Income"}
            ></div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">{source.name}</h3>
              <div className="flex items-center gap-4 mt-1 flex-wrap">
                <span className="text-lg font-semibold text-green-600">
                  {currencySymbol}{source.amount.toLocaleString()}
                  <span className="text-sm text-gray-500 font-normal"> / {source.frequency}</span>
                </span>
                <span className="text-xs px-2 py-1 rounded-full bg-gray-200 text-gray-700 font-medium">{source.type}</span>
                <span className="text-xs px-2 py-1 rounded-full bg-gray-200 text-gray-700 font-medium">{source.category}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleExpand}
              className="p-2 text-gray-400 hover:text-indigo-600 rounded-full hover:bg-gray-100 transition-colors"
              title={isExpanded ? "Collapse" : "Expand"}
            >
              {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
            </button>
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 text-gray-400 hover:text-indigo-600 rounded-full hover:bg-gray-100 transition-colors"
                title="More options"
              >
                <FaEllipsisV />
              </button>
              {menuOpen && (
                <div 
                  className="absolute top-full right-0 mt-2 w-40 bg-white rounded-xl shadow-lg border border-gray-100 z-10 overflow-hidden"
                  style={{ right: 0, left: 'auto' }}
                >
                  <button 
                    onClick={() => { onEdit(); setMenuOpen(false); }} 
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <FaPen /> Edit
                  </button>
                  {isPaused ? (
                    <button 
                      onClick={() => { onResume(); setMenuOpen(false); }} 
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                    >
                      <FaPlay /> Resume
                    </button>
                  ) : (
                    <button 
                      onClick={() => { onPause(); setMenuOpen(false); }} 
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                    >
                      <FaPause /> Pause
                    </button>
                  )}
                  <button 
                    onClick={() => { onDelete(); setMenuOpen(false); }} 
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <FaTrash /> Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Expanded Details */}
      {isExpanded && (
        <div className="mt-2 p-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700">
            <div><strong>Start Date:</strong> {new Date(source.startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
            <div><strong>Status:</strong> <span className={`font-semibold ${isPaused ? "text-amber-600" : "text-green-600"}`}>{source.status.charAt(0).toUpperCase() + source.status.slice(1)}</span></div>
            {source.notes && <div className="sm:col-span-2"><strong>Notes:</strong> {source.notes}</div>}
          </div>
        </div>
      )}
    </div>
  );
}

// Form Modal Component
function IncomeSourceForm({ initialData, onSave, onCancel }) {
  const [formData, setFormData] = useState(
    initialData || {
      name: "", type: "fixed", category: "active", amount: "",
      frequency: "monthly", currency: "INR",
      startDate: new Date().toISOString().split("T")[0],
      notes: "", color: "bg-indigo-500",
    }
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const colorOptions = [
    { value: "bg-indigo-500", label: "Indigo" }, { value: "bg-purple-500", label: "Purple" },
    { value: "bg-green-500", label: "Green" }, { value: "bg-amber-500", label: "Amber" },
    { value: "bg-rose-500", label: "Rose" }, { value: "bg-sky-500", label: "Sky" },
  ];

  const currencyOptions = [
    { value: "INR", label: "Indian Rupee (₹)" },
    { value: "USD", label: "US Dollar ($)" },
    { value: "EUR", label: "Euro (€)" },
    { value: "GBP", label: "British Pound (£)" }
  ];

  return (
    <div className="fixed inset-0 z-50 mb-[7%] flex items-center justify-center bg-black bg-opacity-70 p-4 animate-fade-in">
      <div className="relative w-full max-w-2xl max-h-[95vh] overflow-y-auto bg-white rounded-3xl shadow-2xl">
        <button onClick={onCancel} className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors z-10" aria-label="Close">
            <FaTimes className="text-gray-600" />
        </button>
        <div className="p-8 border-b">
          <h2 className="text-2xl font-bold text-gray-900">{initialData ? "Edit Income Source" : "Add New Income Source"}</h2>
          <p className="text-gray-500 mt-1">Provide the details for your income stream below.</p>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div>
            <label className="form-label">Source Name *</label>
            <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="form-input" placeholder="e.g., Salary, Side Hustle..." />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="form-label">Type</label>
              <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="form-input">
                <option value="fixed">Fixed</option>
                <option value="variable">Variable</option>
              </select>
            </div>
            <div>
              <label className="form-label">Category</label>
              <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="form-input">
                <option value="active">Active</option>
                <option value="passive">Passive</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className="form-label">Amount *</label>
              <div className="relative">
                <input 
                  type="number" 
                  required 
                  min="0" 
                  step="0.01" 
                  value={formData.amount} 
                  onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })} 
                  className="form-input pl-8" 
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  {currencySymbols[formData.currency] || formData.currency}
                </span>
              </div>
            </div>
            <div>
              <label className="form-label">Frequency</label>
              <select value={formData.frequency} onChange={(e) => setFormData({ ...formData, frequency: e.target.value })} className="form-input">
                <option value="monthly">Monthly</option>
                <option value="weekly">Weekly</option>
                <option value="yearly">Yearly</option>
                <option value="one-time">One-time</option>
              </select>
            </div>
            <div>
              <label className="form-label">Currency</label>
              <select 
                value={formData.currency} 
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })} 
                className="form-input"
              >
                {currencyOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="form-label">Start Date</label>
            <input 
              type="date" 
              value={formData.startDate} 
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} 
              className="form-input" 
            />
          </div>
          <div>
            <label className="form-label">Color Tag</label>
            <div className="flex flex-wrap gap-3 mt-2">
              {colorOptions.map((color) => (
                <button 
                  key={color.value} 
                  type="button" 
                  onClick={() => setFormData({ ...formData, color: color.value })} 
                  className={`w-9 h-9 rounded-full ${color.value} transition-transform hover:scale-110 ${formData.color === color.value ? "ring-4 ring-offset-2 ring-indigo-500" : ""}`} 
                  title={color.label} 
                />
              ))}
            </div>
          </div>
          <div>
            <label className="form-label">Notes (Optional)</label>
            <textarea 
              value={formData.notes || ""} 
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })} 
              className="form-input" 
              rows={3} 
              placeholder="Add any helpful details..."
            />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button 
              type="button" 
              onClick={onCancel} 
              className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors shadow-md hover:shadow-lg"
            >
              {initialData ? "Save Changes" : "Add Source"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Toast Notification Component
function Toast({ notification, onDismiss }) {
  const { message, type, action } = notification;

  const icons = {
    success: <FaCheckCircle className="text-green-400" />,
    delete: <FaTrash className="text-red-400" />,
  };

  return (
    <div className="fixed bottom-6 right-6 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-4 z-50 animate-fade-in-up">
      {icons[type]}
      <span className="flex-grow">{message}</span>
      {action && (
        <button 
          onClick={action} 
          className="font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5"
        >
          <FaUndo/> Undo
        </button>
      )}
      <button 
        onClick={onDismiss} 
        className="text-gray-400 hover:text-white"
      >
        <FaTimes />
      </button>
    </div>
  );
}