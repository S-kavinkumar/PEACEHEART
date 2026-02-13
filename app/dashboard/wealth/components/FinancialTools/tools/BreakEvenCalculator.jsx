
// File: /app/financial-tools/tools/BreakEvenCalculator.jsx
"use client";
import { useState } from "react";

export default function BreakEvenCalculator(){
  const [inputs, setInputs] = useState({ fixedCost: 50000, pricePerUnit: 200, variableCostPerUnit: 120 });
  const [result, setResult] = useState(null);

  const handle = (f,v) => setInputs(p=>({...p,[f]:Number(v)}));

  const calculate = ()=>{
    const { fixedCost, pricePerUnit, variableCostPerUnit } = inputs;
    const contribution = pricePerUnit - variableCostPerUnit;
    if (contribution <= 0) {
      setResult({ error: 'Price must be greater than variable cost per unit to compute break-even.' });
      return;
    }
    const units = fixedCost / contribution;
    const revenueAtBreakEven = units * pricePerUnit;
    setResult({ units, revenueAtBreakEven, contribution });
  }

  const fmt = v=> new Intl.NumberFormat('en-IN',{maximumFractionDigits:0, style:'currency', currency:'INR'}).format(v);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm text-gray-700">Fixed Costs (₹)</label>
          <input type="number" value={inputs.fixedCost} onChange={(e)=>handle('fixedCost', e.target.value)} className="w-full p-3 border rounded" />
        </div>
        <div>
          <label className="block text-sm text-gray-700">Price per Unit (₹)</label>
          <input type="number" value={inputs.pricePerUnit} onChange={(e)=>handle('pricePerUnit', e.target.value)} className="w-full p-3 border rounded" />
        </div>
        <div>
          <label className="block text-sm text-gray-700">Variable Cost per Unit (₹)</label>
          <input type="number" value={inputs.variableCostPerUnit} onChange={(e)=>handle('variableCostPerUnit', e.target.value)} className="w-full p-3 border rounded" />
        </div>
      </div>

      <button onClick={calculate} className="w-full bg-indigo-600 text-white py-2 rounded-lg">Compute Break-Even</button>

      {result && (
        <div className="bg-white p-4 rounded shadow mt-4">
          {result.error ? (
            <p className="text-red-600">{result.error}</p>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-gray-600">Break-even Units</p>
              <p className="text-2xl font-bold">{Math.ceil(result.units)} units</p>
              <p className="text-sm text-gray-600">Revenue at Break-Even</p>
              <p className="text-lg font-semibold">{fmt(result.revenueAtBreakEven)}</p>
              <p className="text-sm text-gray-600">Contribution Margin per Unit</p>
              <p className="text-lg">{fmt(result.contribution)}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}