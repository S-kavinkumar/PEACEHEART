// NetWorthAdvanced.jsx
"use client";

import React, { useEffect, useState, useCallback } from "react";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const YEARS = [5, 10, 15, 20, 30, 40];

// A map of fields that can be altered with their display names
const ALTERABLE_FIELDS = {
  bankBalance: "Bank balance",
  investments: "Investments",
  property: "Property value",
  otherAssets: "Other assets",
  totalLiabilities: "Total liabilities",
};

// --- HELPER FUNCTIONS ---

/**
 * Parses a string into a number, handling commas and providing a fallback.
 */
function safeParseNumber(str, fallback = 0) {
  if (str === "" || str == null) return fallback;
  const cleaned = String(str).replace(/,/g, "").trim();
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Converts a number to Indian English words (Lakhs, Crores).
 * @param {string|number} numStr The number or string to convert.
 * @returns {string} The number in words.
 */
function numberToWordsIndian(numStr) {
  const num = parseInt(String(numStr).replace(/,/g, ""), 10);
  if (isNaN(num) || num <= 0) return "";

  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
  const teens = ["Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  const convertLessThanThousand = (n) => {
    if (n === 0) return "";
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? " " + ones[n % 10] : "");
    return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 !== 0 ? " " + convertLessThanThousand(n % 100) : "");
  };

  if (num === 0) return "Zero";

  let words = "";
  const crores = Math.floor(num / 10000000);
  if (crores > 0) {
    words += convertLessThanThousand(crores) + " Crore ";
  }

  const lakhs = Math.floor((num % 10000000) / 100000);
  if (lakhs > 0) {
    words += convertLessThanThousand(lakhs) + " Lakh ";
  }

  const thousands = Math.floor((num % 100000) / 1000);
  if (thousands > 0) {
    words += convertLessThanThousand(thousands) + " Thousand ";
  }

  const hundreds = num % 1000;
  if (hundreds > 0) {
    words += convertLessThanThousand(hundreds);
  }

  return words.trim() + " Only";
}

/**
 * Formats a number into a short Indian currency string (e.g., 1.2cr, 25L, 95.5k).
 * @param {number} num The number to format.
 * @returns {string} The abbreviated string.
 */
function formatIndianCurrencyShort(num) {
  if (typeof num !== "number" || !Number.isFinite(num) || num < 0) return "—";

  if (num >= 10000000) { // Crore
    const val = Math.floor((num / 10000000) * 10) / 10;
    return val.toString() + "cr";
  }
  if (num >= 100000) { // Lakh
    const val = Math.floor((num / 100000) * 10) / 10;
    return val.toString() + "L";
  }
  if (num >= 1000) { // Thousand
    const val = Math.floor((num / 1000) * 10) / 10;
    return val.toString() + "k";
  }
  return num.toString();
}

/**
 * Formats a number safely into the INR currency format.
 */
const formatSafe = (value) =>
  Number.isFinite(value) ? currency.format(Math.max(0, Math.round(value))) : "—";

/**
 * Formats a number for the dashboard, combining currency and short format.
 */
const formatDashboardAmount = (value) => {
    const formattedCurrency = formatSafe(value);
    if (formattedCurrency === "—" || value <= 0) return formattedCurrency;
    
    const shortFormat = formatIndianCurrencyShort(value);
    return `${formattedCurrency} (${shortFormat})`;
}

// --- END OF HELPER FUNCTIONS ---

export default function NetWorthAdvanced() {
  // State for actual values
  const [bankBalance, setBankBalance] = useState(200000);
  const [investments, setInvestments] = useState(500000);
  const [property, setProperty] = useState(1200000);
  const [otherAssets, setOtherAssets] = useState(50000);
  const [totalLiabilities, setTotalLiabilities] = useState(250000);
  const [goalAmount, setGoalAmount] = useState(5000000);
  const [yearsToGoal, setYearsToGoal] = useState(10);
  const [expectedAnnualGrowth, setExpectedAnnualGrowth] = useState(7);
  const [inflationRate, setInflationRate] = useState(6);

  // UI state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [isAlterFormOpen, setIsAlterFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Local form state (strings)
  const [form, setForm] = useState({
    bankBalance: "200000",
    investments: "500000",
    property: "1200000",
    otherAssets: "50000",
    totalLiabilities: "250000",
    goalAmount: "5000000",
    yearsToGoal: "10",
    expectedAnnualGrowth: "7",
    inflationRate: "6",
  });
  
  // State for the alter form
  const [alterForm, setAlterForm] = useState({
    field: 'bankBalance',
    operation: 'add',
    value: '',
  });

  // Validation errors
  const [formErrors, setFormErrors] = useState({});

  // Fetch data from API
  const fetchNetWorth = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/networth');
      if (!response.ok) {
        throw new Error('Failed to fetch net worth data');
      }
      const data = await response.json();
      
      // Update state with fetched data
      setBankBalance(data.bankBalance);
      setInvestments(data.investments);
      setProperty(data.property);
      setOtherAssets(data.otherAssets);
      setTotalLiabilities(data.totalLiabilities);
      setGoalAmount(data.goalAmount);
      setYearsToGoal(data.yearsToGoal);
      setExpectedAnnualGrowth(data.expectedAnnualGrowth);
      setInflationRate(data.inflationRate);
      
      // Update form state
      setForm({
        bankBalance: data.bankBalance.toString(),
        investments: data.investments.toString(),
        property: data.property.toString(),
        otherAssets: data.otherAssets.toString(),
        totalLiabilities: data.totalLiabilities.toString(),
        goalAmount: data.goalAmount.toString(),
        yearsToGoal: data.yearsToGoal.toString(),
        expectedAnnualGrowth: data.expectedAnnualGrowth.toString(),
        inflationRate: data.inflationRate.toString(),
      });
      
      setError(null);
    } catch (err) {
      console.error('Error fetching net worth:', err);
      setError('Failed to load net worth data');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial data fetch
  useEffect(() => {
    fetchNetWorth();
  }, [fetchNetWorth]);

  // Derived values
  const assetsTotal = bankBalance + investments + property + otherAssets;
  const currentNetWorth = assetsTotal - totalLiabilities;
  const progressPercent = goalAmount > 0 ? Math.min(100, (currentNetWorth / goalAmount) * 100) : 0;

  // Required annual return calculation
  const requiredAnnualReturn = (() => {
    if (currentNetWorth <= 0 || goalAmount <= currentNetWorth || yearsToGoal <= 0) {
      return null;
    }
    try {
      const r = Math.pow(goalAmount / currentNetWorth, 1 / yearsToGoal) - 1;
      if (!Number.isFinite(r) || r < -0.99999) return null;
      return r;
    } catch (e) {
      return null;
    }
  })();

  // Projection calculations
  const computeProjectionRow = (n) => {
    const g = expectedAnnualGrowth / 100;
    const inf = inflationRate / 100;
    const nominal = currentNetWorth * Math.pow(1 + g, n);
    const afterInflation = nominal / Math.pow(1 + inf, n);
    return {
      years: n,
      nominal,
      afterInflation,
    };
  };

  const projections = YEARS.map((y) => computeProjectionRow(y));

  // Keyboard handler (escape to close modals)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        if (isAlterFormOpen) {
          closeAlterForm();
        } else if (isFormOpen) {
          closeForm();
        } else if (isInfoOpen) {
          closeInfo();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFormOpen, isInfoOpen, isAlterFormOpen]);

  // Prevent body scroll when any modal is open
  useEffect(() => {
    if (isFormOpen || isInfoOpen || isAlterFormOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isFormOpen, isInfoOpen, isAlterFormOpen]);

  // Open form -> initialize local form values from current state
  function openForm() {
    setForm({
      bankBalance: bankBalance.toString(),
      investments: investments.toString(),
      property: property.toString(),
      otherAssets: otherAssets.toString(),
      totalLiabilities: totalLiabilities.toString(),
      goalAmount: goalAmount.toString(),
      yearsToGoal: yearsToGoal.toString(),
      expectedAnnualGrowth: expectedAnnualGrowth.toString(),
      inflationRate: inflationRate.toString(),
    });
    setFormErrors({});
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
  }

  function openInfo() {
    setIsInfoOpen(true);
  }
  
  function closeInfo() {
    setIsInfoOpen(false);
  }
  
  // Alter modal functions
  function openAlterForm() {
    setAlterForm({ field: 'bankBalance', operation: 'add', value: '' });
    setIsAlterFormOpen(true);
  }

  function closeAlterForm() {
    setIsAlterFormOpen(false);
  }
  
  function handleAlterChange(key, value) {
    setAlterForm(prev => ({ ...prev, [key]: value }));
  }

  function handleAlterApply(e) {
    e.preventDefault();
    const { field, operation, value } = alterForm;
    
    const currentValue = safeParseNumber(form[field], 0);
    const alterAmount = safeParseNumber(value, 0);

    if (alterAmount <= 0) {
        closeAlterForm();
        return;
    }

    const newValue = operation === 'add'
      ? currentValue + alterAmount
      : Math.max(0, currentValue - alterAmount);
    
    onFieldChange(field, String(newValue));
    closeAlterForm();
  }

  // Form field change handler
  function onFieldChange(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (formErrors[key]) {
      setFormErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  // Validate form before saving
  function validateForm(values) {
    const errors = {};
    
    const bn = safeParseNumber(values.bankBalance);
    const inv = safeParseNumber(values.investments);
    const prop = safeParseNumber(values.property);
    const other = safeParseNumber(values.otherAssets);
    const liab = safeParseNumber(values.totalLiabilities);
    const goal = safeParseNumber(values.goalAmount);
    const years = safeParseNumber(values.yearsToGoal);
    const growth = safeParseNumber(values.expectedAnnualGrowth);
    const infl = safeParseNumber(values.inflationRate);

    if (bn < 0) errors.bankBalance = "Cannot be negative";
    if (inv < 0) errors.investments = "Cannot be negative";
    if (prop < 0) errors.property = "Cannot be negative";
    if (other < 0) errors.otherAssets = "Cannot be negative";
    if (liab < 0) errors.totalLiabilities = "Cannot be negative";
    if (goal <= 0) errors.goalAmount = "Goal must be greater than 0";
    if (years < 1 || !Number.isInteger(years)) errors.yearsToGoal = "Must be at least 1 year and a whole number";
    if (!Number.isFinite(growth) || growth < -100 || growth > 100) errors.expectedAnnualGrowth = "Must be between -100 and 100";
    if (!Number.isFinite(infl) || infl < -100 || infl > 100) errors.inflationRate = "Must be between -100 and 100";

    return errors;
  }

  // Save to database
  async function handleFormSave(e) {
    e.preventDefault();
    const errors = validateForm(form);
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      const response = await fetch('/api/networth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bankBalance: safeParseNumber(form.bankBalance),
          investments: safeParseNumber(form.investments),
          property: safeParseNumber(form.property),
          otherAssets: safeParseNumber(form.otherAssets),
          totalLiabilities: safeParseNumber(form.totalLiabilities),
          goalAmount: safeParseNumber(form.goalAmount),
          yearsToGoal: Math.floor(safeParseNumber(form.yearsToGoal)),
          expectedAnnualGrowth: safeParseNumber(form.expectedAnnualGrowth),
          inflationRate: safeParseNumber(form.inflationRate),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save net worth data');
      }

      const updatedData = await response.json();
      
      // Update local state
      setBankBalance(updatedData.bankBalance);
      setInvestments(updatedData.investments);
      setProperty(updatedData.property);
      setOtherAssets(updatedData.otherAssets);
      setTotalLiabilities(updatedData.totalLiabilities);
      setGoalAmount(updatedData.goalAmount);
      setYearsToGoal(updatedData.yearsToGoal);
      setExpectedAnnualGrowth(updatedData.expectedAnnualGrowth);
      setInflationRate(updatedData.inflationRate);

      setIsFormOpen(false);
    } catch (err) {
      console.error('Error saving net worth:', err);
      setFormErrors({ general: 'Failed to save data. Please try again.' });
    }
  }

  if (loading) {
    return (
      <div className="w-full flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full bg-red-50 border border-red-200 rounded-2xl p-6">
        <div className="text-red-600 text-center">{error}</div>
        <button 
          onClick={fetchNetWorth}
          className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Card */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-sm text-gray-500">Net Worth</h3>
            <div className="mt-2 flex items-end gap-4 flex-wrap">
              <div>
                <div className="text-2xl md:text-3xl font-bold text-gray-900">
                  {formatDashboardAmount(currentNetWorth)}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Assets: {formatDashboardAmount(assetsTotal)} • Liabilities:{" "}
                  {formatDashboardAmount(totalLiabilities)}
                </div>
              </div>

              <div className="px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-sm font-medium">
                {progressPercent.toFixed(1)}% of your goal
              </div>

              <div className="text-sm text-gray-600">
                <div>
                  Goal: <span className="font-semibold">{formatDashboardAmount(goalAmount)}</span>
                </div>
                <div>
                  Years set: <span className="font-semibold">{yearsToGoal}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={openForm}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg shadow-sm transition"
              >
                Update Net Worth
              </button>
              <button
                onClick={openInfo}
                className="border border-gray-200 px-3 py-2 rounded-lg text-sm bg-white hover:bg-gray-50 transition"
              >
                ℹ️ 
              </button>
            </div>
          </div>

          {/* Right summary */}
          <div className="w-full md:w-56 bg-gray-50 rounded-lg p-3">
            <div className="text-xs text-gray-500">Required annual return</div>
            <div className="mt-1 font-semibold text-gray-900">
              {requiredAnnualReturn == null
                ? "—"
                : `${(requiredAnnualReturn * 100).toFixed(2)}% /yr`}
            </div>
            <div className="text-xs text-gray-500 mt-3">Expected growth</div>
            <div className="mt-1 font-semibold text-gray-900">
              {expectedAnnualGrowth}% nominal
            </div>
            <div className="text-xs text-gray-500 mt-3">Inflation (used)</div>
            <div className="mt-1 font-semibold text-gray-900">{inflationRate}%</div>
          </div>
        </div>

        {/* Suggestions */}
        <div className="mt-5 border-t pt-4 flex flex-wrap gap-2">
          <span className="text-xs text-gray-500">Suggestions:</span>
          <span className="text-xs text-indigo-600">Track monthly savings</span>
          <span className="text-xs text-indigo-600">Add asset categories (gold, PPF)</span>
          <span className="text-xs text-indigo-600">Connect to bank (future)</span>
        </div>
      </div>

      {/* Form Modal */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          onClick={closeForm}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <form
            onSubmit={handleFormSave}
            className="relative z-10 w-full max-w-4xl mb-[7%] text-black bg-white rounded-2xl shadow-xl p-6 m-4 overflow-hidden max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeForm}
              className="absolute right-3 top-3 text-gray-500 hover:text-gray-700 text-xl"
              aria-label="Close"
            >
              ✕
            </button>

            <h3 className="text-lg font-semibold mb-2">Update Net Worth</h3>
            <p className="text-sm text-gray-500 mb-4">
              Enter your assets, liabilities, and goal details. Changes apply only when you click Save.
            </p>

            {formErrors.general && (
              <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                {formErrors.general}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Assets */}
              <div className="bg-gray-50 p-4 rounded-xl space-y-3">
                <h4 className="font-medium text-gray-700">Assets</h4>

                <div>
                  <label className="text-xs text-gray-600 block mb-1">Bank balance (₹)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    className={`w-full border ${formErrors.bankBalance ? "border-red-400" : "border-gray-300"} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg px-3 py-2`}
                    value={form.bankBalance}
                    onChange={(e) => onFieldChange("bankBalance", e.target.value)}
                  />
                  {formErrors.bankBalance ? (
                    <div className="text-xs text-red-500 mt-1">{formErrors.bankBalance}</div>
                  ) : (
                    <div className="text-xs text-gray-500 mt-1 pl-1 capitalize" style={{minHeight: '1rem'}}>
                      {numberToWordsIndian(form.bankBalance)}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-xs text-gray-600 block mb-1">Investments (stocks, MF) (₹)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    className={`w-full border ${formErrors.investments ? "border-red-400" : "border-gray-300"} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg px-3 py-2`}
                    value={form.investments}
                    onChange={(e) => onFieldChange("investments", e.target.value)}
                  />
                  {formErrors.investments ? (
                     <div className="text-xs text-red-500 mt-1">{formErrors.investments}</div>
                  ) : (
                    <div className="text-xs text-gray-500 mt-1 pl-1 capitalize" style={{minHeight: '1rem'}}>
                      {numberToWordsIndian(form.investments)}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-xs text-gray-600 block mb-1">Property value (₹)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    className={`w-full border ${formErrors.property ? "border-red-400" : "border-gray-300"} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg px-3 py-2`}
                    value={form.property}
                    onChange={(e) => onFieldChange("property", e.target.value)}
                  />
                  {formErrors.property ? (
                    <div className="text-xs text-red-500 mt-1">{formErrors.property}</div>
                  ) : (
                     <div className="text-xs text-gray-500 mt-1 pl-1 capitalize" style={{minHeight: '1rem'}}>
                      {numberToWordsIndian(form.property)}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-xs text-gray-600 block mb-1">Other assets (₹)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    className={`w-full border ${formErrors.otherAssets ? "border-red-400" : "border-gray-300"} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg px-3 py-2`}
                    value={form.otherAssets}
                    onChange={(e) => onFieldChange("otherAssets", e.target.value)}
                  />
                  {formErrors.otherAssets ? (
                     <div className="text-xs text-red-500 mt-1">{formErrors.otherAssets}</div>
                  ) : (
                     <div className="text-xs text-gray-500 mt-1 pl-1 capitalize" style={{minHeight: '1rem'}}>
                      {numberToWordsIndian(form.otherAssets)}
                    </div>
                  )}
                </div>
              </div>

              {/* Liabilities & Goals */}
              <div className="bg-gray-50 p-4 rounded-xl space-y-3">
                <h4 className="font-medium text-gray-700">Liabilities & Goals</h4>

                <div>
                  <label className="text-xs text-gray-600 block mb-1">Total liabilities (₹)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    className={`w-full border ${formErrors.totalLiabilities ? "border-red-400" : "border-gray-300"} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg px-3 py-2`}
                    value={form.totalLiabilities}
                    onChange={(e) => onFieldChange("totalLiabilities", e.target.value)}
                  />
                  {formErrors.totalLiabilities ? (
                    <div className="text-xs text-red-500 mt-1">{formErrors.totalLiabilities}</div>
                  ) : (
                    <div className="text-xs text-gray-500 mt-1 pl-1 capitalize" style={{minHeight: '1rem'}}>
                      {numberToWordsIndian(form.totalLiabilities)}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-xs text-gray-600 block mb-1">Net worth goal (₹)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    className={`w-full border ${formErrors.goalAmount ? "border-red-400" : "border-gray-300"} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg px-3 py-2`}
                    value={form.goalAmount}
                    onChange={(e) => onFieldChange("goalAmount", e.target.value)}
                  />
                   {formErrors.goalAmount ? (
                     <div className="text-xs text-red-500 mt-1">{formErrors.goalAmount}</div>
                   ) : (
                     <div className="text-xs text-gray-500 mt-1 pl-1 capitalize" style={{minHeight: '1rem'}}>
                       {numberToWordsIndian(form.goalAmount)}
                     </div>
                   )}
                </div>

                <div>
                  <label className="text-xs text-gray-600 block mb-1">Years to reach goal</label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    className={`w-full border ${formErrors.yearsToGoal ? "border-red-400" : "border-gray-300"} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg px-3 py-2`}
                    value={form.yearsToGoal}
                    onChange={(e) => onFieldChange("yearsToGoal", e.target.value)}
                  />
                  {formErrors.yearsToGoal && <div className="text-xs text-red-500 mt-1">{formErrors.yearsToGoal}</div>}
                </div>

                <div>
                  <label className="text-xs text-gray-600 block mb-1">Expected annual growth (%)</label>
                  <input
                    type="number"
                    min={-100}
                    max={100}
                    step={0.1}
                    className={`w-full border ${formErrors.expectedAnnualGrowth ? "border-red-400" : "border-gray-300"} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg px-3 py-2`}
                    value={form.expectedAnnualGrowth}
                    onChange={(e) => onFieldChange("expectedAnnualGrowth", e.target.value)}
                  />
                  {formErrors.expectedAnnualGrowth && <div className="text-xs text-red-500 mt-1">{formErrors.expectedAnnualGrowth}</div>}
                </div>

                <div>
                  <label className="text-xs text-gray-600 block mb-1">Inflation rate (%)</label>
                  <input
                    type="number"
                    min={-10}
                    max={100}
                    step={0.1}
                    className={`w-full border ${formErrors.inflationRate ? "border-red-400" : "border-gray-300"} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg px-3 py-2`}
                    value={form.inflationRate}
                    onChange={(e) => onFieldChange("inflationRate", e.target.value)}
                  />
                  {formErrors.inflationRate && <div className="text-xs text-red-500 mt-1">{formErrors.inflationRate}</div>}
                </div>
              </div>
            </div>

            <div className="mt-6 flex text-black justify-between items-center">
              <button
                type="button"
                onClick={openAlterForm}
                className="px-4 py-2 rounded-lg border border-gray-300 bg-orange-400 text-white font-bold hover:bg-green-700 text-sm"
              >
                Alter
              </button>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700"
                >
                  Save
                </button>
              </div>
            </div>
          </form>
          
          {/* Alter Form Modal */}
          {isAlterFormOpen && (
             <div
               className="fixed inset-0 z-[60] text-black text-sm font-extrabold flex items-center justify-center px-4"
               onClick={closeAlterForm}
             >
               <div className="absolute inset-0 bg-black/20" />
               <form 
                 onSubmit={handleAlterApply}
                 className="relative z-10 w-full max-w-sm bg-white rounded-2xl shadow-xl p-6 m-4"
                 onClick={(e) => e.stopPropagation()}
               >
                   <button
                       type="button"
                       onClick={closeAlterForm}
                       className="absolute right-3 top-3 text-gray-500 hover:text-gray-700 text-xl"
                       aria-label="Close"
                   >
                       ✕
                   </button>
                   <h4 className="text-xl font-extrabold mb-4">Alter a Value</h4>
                   
                   <div className="space-y-4">
                       <div>
                           <label className="text-xs text-gray-600 block mb-1">Field to alter</label>
                           <select
                               value={alterForm.field}
                               onChange={(e) => handleAlterChange('field', e.target.value)}
                               className="w-full border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg px-3 py-2 text-sm"
                           >
                               {Object.entries(ALTERABLE_FIELDS).map(([key, label]) => (
                                   <option key={key} value={key}>{label}</option>
                               ))}
                           </select>
                       </div>
                       
                       <div>
                           <label className="text-xs text-gray-600 block mb-1">Operation</label>
                           <div className="flex items-center gap-4">
                               <label className="flex items-center gap-2 text-sm">
                                   <input type="radio" name="operation" value="add" checked={alterForm.operation === 'add'} onChange={(e) => handleAlterChange('operation', e.target.value)} className="text-indigo-600 focus:ring-indigo-500"/>
                                   Add
                               </label>
                               <label className="flex items-center gap-2 text-sm">
                                   <input type="radio" name="operation" value="subtract" checked={alterForm.operation === 'subtract'} onChange={(e) => handleAlterChange('operation', e.target.value)} className="text-indigo-600 focus:ring-indigo-500"/>
                                   Subtract
                               </label>
                           </div>
                       </div>

                       <div>
                           <label className="text-xs text-gray-600 block mb-1">Amount (₹)</label>
                            <input
                               type="number"
                               inputMode="numeric"
                               placeholder="e.g., 10000"
                               value={alterForm.value}
                               onChange={(e) => handleAlterChange('value', e.target.value)}
                               className="w-full border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg px-3 py-2"
                               autoFocus
                           />
                       </div>
                   </div>
                   
                   <div className="mt-6 flex justify-end gap-3">
                       <button type="button" onClick={closeAlterForm} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100">
                           Cancel
                       </button>
                       <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700">
                           Apply
                       </button>
                   </div>
               </form>
             </div>
          )}
        </div>
      )}

      {/* Projections Modal */}
      {isInfoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          onClick={closeInfo}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="relative z-10 w-full max-w-3xl bg-white rounded-2xl shadow-xl p-6 m-4 overflow-auto max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeInfo}
              className="absolute right-3 top-3 text-gray-500 hover:text-gray-700 text-xl"
            >
              ✕
            </button>

            <h3 className="text-lg font-semibold mb-2">Future Projections</h3>
            <p className="text-sm text-gray-500 mb-4">
              Shown in nominal terms and after adjusting for inflation (using the inflation rate you set).
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-black border-collapse">
                <thead>
                  <tr className="text-left text-xs text-gray-500 border-b">
                    <th className="py-2">Years</th>
                    <th className="py-2">Nominal net worth</th>
                    <th className="py-2">After inflation (real)</th>
                  </tr>
                </thead>
                <tbody>
                  {projections.map((row) => (
                    <tr key={row.years} className="border-b">
                      <td className="py-3">{row.years} yrs</td>
                      <td className="py-3 font-medium">{formatSafe(row.nominal)}</td>
                      <td className="py-3 font-medium">{formatSafe(row.afterInflation)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 border-t pt-4">
              <div className="text-sm text-gray-600">
                <div>
                  <span className="font-semibold">Current:</span> {formatSafe(currentNetWorth)}
                </div>
                <div>
                  <span className="font-semibold">Required annual return to reach goal:</span>{" "}
                  {requiredAnnualReturn == null ? "—" : `${(requiredAnnualReturn * 100).toFixed(2)}%`}
                </div>
              </div>

              <div className="mt-3 text-xs text-gray-500">
                Tip: these are projections — add realistic growth and review periodically. For India-specific
                advice, include conservative property valuations and applicable taxes when integrating persistent data.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}