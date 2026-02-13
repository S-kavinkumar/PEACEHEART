// File: /app/financial-tools/tools/FutureValueCalculator.jsx
"use client";
import { useState } from "react";

export default function FutureValueCalculator() {
  const [inputs, setInputs] = useState({
    presentValue: 10000,
    annualRate: 8,
    years: 10,
    contribution: 0,
    contributionFrequency: "monthly", // monthly or yearly
  });
  const [results, setResults] = useState(null);

  const freqMap = { monthly: 12, yearly: 1 };

  const handleChange = (field, value) =>
    setInputs((p) => ({ ...p, [field]: Number(value) || value }));

  const formatCurrency = (v) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(v);

  const calculate = () => {
    const { presentValue, annualRate, years, contribution, contributionFrequency } = inputs;
    const n = freqMap[contributionFrequency];
    const r = annualRate / 100;
    const periods = years * n;
    const periodRate = r / n;

    // Future value of the present lump sum
    const fvLump = presentValue * Math.pow(1 + periodRate, periods);

    // Future value of an ordinary annuity (contributions at end of period)
    let fvAnnuity = 0;
    if (contribution > 0) {
      if (periodRate === 0) fvAnnuity = contribution * periods;
      else fvAnnuity = contribution * ( (Math.pow(1 + periodRate, periods) - 1) / periodRate );
    }

    const finalValue = fvLump + fvAnnuity;

    setResults({ finalValue, fvLump, fvAnnuity, periods });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Present Value (₹)</label>
          <input type="number" value={inputs.presentValue} onChange={(e)=>handleChange('presentValue', e.target.value)} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"/>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Annual Rate (%)</label>
          <input type="number" step="0.01" value={inputs.annualRate} onChange={(e)=>handleChange('annualRate', e.target.value)} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"/>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Years</label>
          <input type="number" value={inputs.years} onChange={(e)=>handleChange('years', e.target.value)} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"/>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Contribution per Period (₹)</label>
          <input type="number" value={inputs.contribution} onChange={(e)=>handleChange('contribution', e.target.value)} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"/>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Contribution Frequency</label>
          <select value={inputs.contributionFrequency} onChange={(e)=>handleChange('contributionFrequency', e.target.value)} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500">
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>
      </div>

      <button onClick={calculate} className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700">Calculate Future Value</button>

      {results && (
        <div className="bg-white p-6 rounded-lg shadow-sm mt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded">
              <p className="text-sm text-gray-600">Final Value</p>
              <p className="text-xl font-bold text-green-600">{formatCurrency(results.finalValue)}</p>
            </div>
            <div className="p-4 border rounded">
              <p className="text-sm text-gray-600">From Lump Sum</p>
              <p className="text-lg font-semibold">{formatCurrency(results.fvLump)}</p>
            </div>
            <div className="p-4 border rounded">
              <p className="text-sm text-gray-600">From Contributions</p>
              <p className="text-lg font-semibold">{formatCurrency(results.fvAnnuity)}</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-gray-600">Calculation uses compound interest with contributions treated as ordinary annuity (end of period).</p>
        </div>
      )}
    </div>
  );
}





