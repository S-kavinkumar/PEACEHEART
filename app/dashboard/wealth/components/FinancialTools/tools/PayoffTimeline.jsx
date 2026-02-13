
// File: /app/financial-tools/tools/PayoffTimeline.jsx
"use client";
import { useState } from "react";

export default function PayoffTimeline(){
  const [inputs, setInputs] = useState({ loanAmount: 500000, annualRate: 8, years: 10 });
  const [schedule, setSchedule] = useState(null);

  const handle = (f,v)=>setInputs(p=>({...p,[f]:Number(v)}));

  // monthly amortization schedule
  const calculate = ()=>{
    const { loanAmount, annualRate, years } = inputs;
    const monthlyRate = (annualRate/100)/12;
    const n = years*12;
    // monthly payment formula
    const monthlyPayment = monthlyRate === 0 ? loanAmount / n : (loanAmount * monthlyRate) / (1 - Math.pow(1+monthlyRate, -n));

    let balance = loanAmount;
    const rows = [];
    for(let i=1;i<=n;i++){
      const interest = balance * monthlyRate;
      const principalPaid = Math.min(balance, monthlyPayment - interest);
      balance = balance - principalPaid;
      rows.push({ month: i, payment: monthlyPayment, interest, principalPaid, balance: Math.max(0,balance) });
      if (balance <= 0) break;
    }

    setSchedule({ monthlyPayment, rows, totalPaid: monthlyPayment*rows.length, totalInterest: rows.reduce((s,r)=>s+r.interest,0) });
  }

  const fmt = v=> new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR', maximumFractionDigits:0}).format(v);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm text-gray-700">Loan Amount (₹)</label>
          <input type="number" value={inputs.loanAmount} onChange={(e)=>handle('loanAmount', e.target.value)} className="w-full p-3 border rounded" />
        </div>
        <div>
          <label className="block text-sm text-gray-700">Annual Rate (%)</label>
          <input type="number" step="0.01" value={inputs.annualRate} onChange={(e)=>handle('annualRate', e.target.value)} className="w-full p-3 border rounded" />
        </div>
        <div>
          <label className="block text-sm text-gray-700">Term (Years)</label>
          <input type="number" value={inputs.years} onChange={(e)=>handle('years', e.target.value)} className="w-full p-3 border rounded" />
        </div>
      </div>

      <button onClick={calculate} className="w-full bg-indigo-600 text-white py-2 rounded">Generate Payoff Timeline</button>

      {schedule && (
        <div className="bg-white p-4 rounded shadow mt-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="p-3 border rounded"><p className="text-sm text-gray-600">Monthly Payment</p><p className="font-bold text-lg">{fmt(schedule.monthlyPayment)}</p></div>
            <div className="p-3 border rounded"><p className="text-sm text-gray-600">Total Interest</p><p className="font-bold text-lg">{fmt(schedule.totalInterest)}</p></div>
            <div className="p-3 border rounded"><p className="text-sm text-gray-600">Total Paid</p><p className="font-bold text-lg">{fmt(schedule.totalPaid)}</p></div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2">#</th>
                  <th className="p-2">Payment</th>
                  <th className="p-2">Interest</th>
                  <th className="p-2">Principal</th>
                  <th className="p-2">Balance</th>
                </tr>
              </thead>
              <tbody>
                {schedule.rows.map(r=> (
                  <tr key={r.month} className="border-b hover:bg-gray-50">
                    <td className="p-2">{r.month}</td>
                    <td className="p-2">{fmt(r.payment)}</td>
                    <td className="p-2">{fmt(r.interest)}</td>
                    <td className="p-2">{fmt(r.principalPaid)}</td>
                    <td className="p-2">{fmt(r.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
