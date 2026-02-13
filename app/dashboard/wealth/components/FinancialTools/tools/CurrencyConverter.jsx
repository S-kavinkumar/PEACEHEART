
// File: /app/financial-tools/tools/CurrencyConverter.jsx
"use client";
import { useState } from "react";

const currencyList = ['INR','USD','EUR','GBP','JPY','AUD','CAD'];

export default function CurrencyConverter(){
  const [amount, setAmount] = useState(1000);
  const [from, setFrom] = useState('INR');
  const [to, setTo] = useState('USD');
  const [rate, setRate] = useState(0.012); // default sample rate INR->USD
  const [result, setResult] = useState(null);

  const fmt = v=> new Intl.NumberFormat('en-IN',{style:'currency', currency: to, maximumFractionDigits:2}).format(v);

  const convert = ()=>{
    const converted = Number(amount) * Number(rate);
    setResult(converted);
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm text-gray-700">Amount</label>
          <input type="number" value={amount} onChange={(e)=>setAmount(e.target.value)} className="w-full p-3 border rounded" />
        </div>
        <div>
          <label className="block text-sm text-gray-700">From</label>
          <select value={from} onChange={(e)=>setFrom(e.target.value)} className="w-full p-3 border rounded">
            {currencyList.map(c=> <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-700">To</label>
          <select value={to} onChange={(e)=>setTo(e.target.value)} className="w-full p-3 border rounded">
            {currencyList.map(c=> <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-gray-700">Exchange Rate</label>
          <input type="number" step="0.000001" value={rate} onChange={(e)=>setRate(e.target.value)} className="w-full p-3 border rounded" />
          <p className="text-xs text-gray-500 mt-1">Enter rate as 1 {from} = x {to}. For live rates, replace this field via an API call in your app.</p>
        </div>
        <div className="flex items-end">
          <button onClick={convert} className="w-full bg-indigo-600 text-white py-2 rounded">Convert</button>
        </div>
      </div>

      {result !== null && (
        <div className="bg-white p-4 rounded shadow">
          <p className="text-sm text-gray-600">Converted Amount</p>
          <p className="text-2xl font-bold">{fmt(result)}</p>
        </div>
      )}
    </div>
  )
}
