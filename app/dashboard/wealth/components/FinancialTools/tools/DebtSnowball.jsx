// // app/financial-tools/tools/DebtSnowball.jsx
// "use client";
// import { useState } from "react";

// const DebtSnowball = () => {
//   const [debts, setDebts] = useState([
//     { id: 1, name: "Credit Card", balance: 50000, minPayment: 2500, rate: 18 }
//   ]);
//   const [extraPayment, setExtraPayment] = useState(5000);
//   const [method, setMethod] = useState('snowball'); // snowball or avalanche
//   const [results, setResults] = useState(null);
//   const [showSchedule, setShowSchedule] = useState(false);

//   const addDebt = () => {
//     const newId = Math.max(...debts.map(d => d.id), 0) + 1;
//     setDebts([...debts, { 
//       id: newId, 
//       name: `Debt ${newId}`, 
//       balance: 0, 
//       minPayment: 0, 
//       rate: 0 
//     }]);
//   };

//   const removeDebt = (id) => {
//     setDebts(debts.filter(d => d.id !== id));
//   };

//   const updateDebt = (id, field, value) => {
//     setDebts(debts.map(d => 
//       d.id === id ? { ...d, [field]: field === 'name' ? value : Number(value) } : d
//     ));
//   };

//   const calculateDebtPayoff = () => {
//     if (debts.length === 0 || debts.some(d => d.balance <= 0 || d.minPayment <= 0)) {
//       alert("Please enter valid debt information");
//       return;
//     }

//     // Sort debts based on method
//     let sortedDebts = [...debts];
//     if (method === 'snowball') {
//       sortedDebts.sort((a, b) => a.balance - b.balance); // Lowest balance first
//     } else {
//       sortedDebts.sort((a, b) => b.rate - a.rate); // Highest rate first
//     }

//     // Calculate payoff schedule
//     const schedule = [];
//     let activeDebts = sortedDebts.map(d => ({
//       ...d,
//       remainingBalance: d.balance,
//       monthlyPayment: d.minPayment,
//       totalInterestPaid: 0,
//       monthsPaid: 0,
//       paidOff: false
//     }));

//     let month = 0;
//     let availableExtra = extraPayment;
//     const totalMinPayments = debts.reduce((sum, d) => sum + d.minPayment, 0);

//     while (activeDebts.some(d => !d.paidOff)) {
//       month++;
//       const monthData = {
//         month,
//         payments: [],
//         totalPayment: 0,
//         totalBalance: 0
//       };

//       // Reset available extra for this month
//       availableExtra = extraPayment;

//       // Process each debt
//       for (let i = 0; i < activeDebts.length; i++) {
//         const debt = activeDebts[i];
        
//         if (debt.paidOff) continue;

//         const monthlyInterest = (debt.remainingBalance * debt.rate) / 100 / 12;
//         let payment = debt.minPayment;

//         // Add extra payment to the first unpaid debt (snowball/avalanche target)
//         if (availableExtra > 0 && !debt.paidOff) {
//           const firstUnpaidIndex = activeDebts.findIndex(d => !d.paidOff);
//           if (i === firstUnpaidIndex) {
//             payment += availableExtra;
//             availableExtra = 0;
//           }
//         }

//         // Adjust if payment exceeds remaining balance
//         const effectivePayment = Math.min(payment, debt.remainingBalance + monthlyInterest);
//         const principalPayment = effectivePayment - monthlyInterest;
        
//         debt.remainingBalance -= principalPayment;
//         debt.totalInterestPaid += monthlyInterest;
//         debt.monthsPaid++;

//         if (debt.remainingBalance <= 0.01) {
//           debt.remainingBalance = 0;
//           debt.paidOff = true;
//           // Add this debt's minimum payment to extra payment for next month
//           extraPayment += debt.minPayment;
//         }

//         monthData.payments.push({
//           name: debt.name,
//           payment: effectivePayment,
//           principal: principalPayment,
//           interest: monthlyInterest,
//           balance: debt.remainingBalance
//         });

//         monthData.totalPayment += effectivePayment;
//         monthData.totalBalance += debt.remainingBalance;
//       }

//       schedule.push(monthData);

//       // Safety check to prevent infinite loop
//       if (month > 360) break;
//     }

//     // Calculate summary statistics
//     const totalInterest = activeDebts.reduce((sum, d) => sum + d.totalInterestPaid, 0);
//     const totalPaid = debts.reduce((sum, d) => sum + d.balance, 0) + totalInterest;
//     const monthsToPayoff = month;

//     // Calculate comparison with minimum payments only
//     let minPaymentMonths = 0;
//     let minPaymentInterest = 0;
//     let tempDebts = debts.map(d => ({ ...d, tempBalance: d.balance }));
    
//     while (tempDebts.some(d => d.tempBalance > 0) && minPaymentMonths < 360) {
//       minPaymentMonths++;
//       tempDebts.forEach(d => {
//         if (d.tempBalance > 0) {
//           const interest = (d.tempBalance * d.rate) / 100 / 12;
//           const principal = Math.max(0, d.minPayment - interest);
//           d.tempBalance = Math.max(0, d.tempBalance - principal);
//           minPaymentInterest += interest;
//         }
//       });
//     }

//     setResults({
//       schedule: schedule.slice(0, 24), // Show first 24 months
//       totalMonths: monthsToPayoff,
//       totalInterest,
//       totalPaid,
//       debtFreeDate: new Date(Date.now() + monthsToPayoff * 30 * 24 * 60 * 60 * 1000),
//       savedInterest: minPaymentInterest - totalInterest,
//       savedMonths: minPaymentMonths - monthsToPayoff,
//       payoffOrder: sortedDebts.map(d => d.name),
//       debtSummary: activeDebts
//     });
//   };

//   const formatCurrency = (amount) => {
//     return new Intl.NumberFormat('en-IN', {
//       style: 'currency',
//       currency: 'INR',
//       maximumFractionDigits: 0
//     }).format(amount);
//   };

//   return (
//     <div className="space-y-6">
//       {/* Method Selection */}
//       <div className="bg-blue-50 p-4 rounded-lg">
//         <label className="block text-sm font-medium text-gray-700 mb-2">Payoff Strategy</label>
//         <div className="grid grid-cols-2 gap-4">
//           <button
//             onClick={() => setMethod('snowball')}
//             className={`p-3 rounded-lg border-2 transition-colors ${
//               method === 'snowball' 
//                 ? 'border-blue-500 bg-blue-100 text-blue-700' 
//                 : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
//             }`}
//           >
//             <div className="font-semibold">❄️ Debt Snowball</div>
//             <div className="text-xs mt-1">Pay smallest balance first</div>
//           </button>
//           <button
//             onClick={() => setMethod('avalanche')}
//             className={`p-3 rounded-lg border-2 transition-colors ${
//               method === 'avalanche' 
//                 ? 'border-blue-500 bg-blue-100 text-blue-700' 
//                 : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
//             }`}
//           >
//             <div className="font-semibold">🏔️ Debt Avalanche</div>
//             <div className="text-xs mt-1">Pay highest rate first</div>
//           </button>
//         </div>
//       </div>

//       {/* Debt List */}
//       <div className="space-y-4">
//         <div className="flex justify-between items-center">
//           <h3 className="text-lg font-semibold">Your Debts</h3>
//           <button
//             onClick={addDebt}
//             className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
//           >
//             + Add Debt
//           </button>
//         </div>

//         {debts.map((debt) => (
//           <div key={debt.id} className="bg-white p-4 rounded-lg border border-gray-200">
//             <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
//               <div>
//                 <label className="block text-xs text-gray-600 mb-1">Debt Name</label>
//                 <input
//                   type="text"
//                   value={debt.name}
//                   onChange={(e) => updateDebt(debt.id, 'name', e.target.value)}
//                   className="w-full p-2 border border-gray-300 rounded"
//                   placeholder="e.g., Credit Card"
//                 />
//               </div>
//               <div>
//                 <label className="block text-xs text-gray-600 mb-1">Balance (₹)</label>
//                 <input
//                   type="number"
//                   value={debt.balance}
//                   onChange={(e) => updateDebt(debt.id, 'balance', e.target.value)}
//                   className="w-full p-2 border border-gray-300 rounded"
//                 />
//               </div>
//               <div>
//                 <label className="block text-xs text-gray-600 mb-1">Min Payment (₹)</label>
//                 <input
//                   type="number"
//                   value={debt.minPayment}
//                   onChange={(e) => updateDebt(debt.id, 'minPayment', e.target.value)}
//                   className="w-full p-2 border border-gray-300 rounded"
//                 />
//               </div>
//               <div>
//                 <label className="block text-xs text-gray-600 mb-1">Interest Rate (%)</label>
//                 <input
//                   type="number"
//                   step="0.1"
//                   value={debt.rate}
//                   onChange={(e) => updateDebt(debt.id, 'rate', e.target.value)}
//                   className="w-full p-2 border border-gray-300 rounded"
//                 />
//               </div>
//               <div className="flex items-end">
//                 <button
//                   onClick={() => removeDebt(debt.id)}
//                   className="w-full bg-red-100 text-red-600 p-2 rounded hover:bg-red-200 transition-colors"
//                 >
//                   Remove
//                 </button>
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>

//       {/* Extra Payment */}
//       <div className="bg-gray-50 p-4 rounded-lg">
//         <label className="block text-sm font-medium text-gray-700 mb-2">
//           Extra Monthly Payment (₹)
//         </label>
//         <input
//           type="number"
//           value={extraPayment}
//           onChange={(e) => setExtraPayment(Number(e.target.value))}
//           className="w-full p-3 border border-gray-300 rounded-lg"
//           placeholder="Amount above minimum payments"
//         />
//         <p className="text-xs text-gray-600 mt-1">
//           This amount will be added to accelerate debt payoff
//         </p>
//       </div>

//       <button
//         onClick={calculateDebtPayoff}
//         className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
//       >
//         Calculate Payoff Plan
//       </button>

//       {results && (
//         <div className="space-y-6">
//           {/* Summary Cards */}
//           <div className="bg-gradient-to-r from-green-50 to-blue-50 p-6 rounded-lg">
//             <h3 className="text-lg font-semibold mb-4">Payoff Summary</h3>
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//               <div className="bg-white p-4 rounded-lg shadow-sm">
//                 <p className="text-sm text-gray-600">Debt-Free In</p>
//                 <p className="text-2xl font-bold text-green-600">{results.totalMonths} months</p>
//                 <p className="text-xs text-gray-500">
//                   {results.debtFreeDate.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
//                 </p>
//               </div>
//               <div className="bg-white p-4 rounded-lg shadow-sm">
//                 <p className="text-sm text-gray-600">Total Interest</p>
//                 <p className="text-2xl font-bold text-orange-600">{formatCurrency(results.totalInterest)}</p>
//               </div>
//               <div className="bg-white p-4 rounded-lg shadow-sm">
//                 <p className="text-sm text-gray-600">Interest Saved</p>
//                 <p className="text-2xl font-bold text-blue-600">{formatCurrency(results.savedInterest)}</p>
//                 <p className="text-xs text-gray-500">vs minimum payments</p>
//               </div>
//               <div className="bg-white p-4 rounded-lg shadow-sm">
//                 <p className="text-sm text-gray-600">Time Saved</p>
//                 <p className="text-2xl font-bold text-purple-600">{results.savedMonths} months</p>
//                 <p className="text-xs text-gray-500">vs minimum payments</p>
//               </div>
//             </div>
//           </div>

//           {/* Payoff Order */}
//           <div className="bg-white p-6 rounded-lg border border-gray-200">
//             <h3 className="text-lg font-semibold mb-4">
//               {method === 'snowball' ? '❄️ Snowball' : '🏔️ Avalanche'} Payoff Order
//             </h3>
//             <div className="flex flex-wrap gap-2">
//               {results.payoffOrder.map((name, index) => (
//                 <div key={index} className="flex items-center">
//                   <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium">
//                     {index + 1}. {name}
//                   </span>
//                   {index < results.payoffOrder.length - 1 && (
//                     <span className="mx-2 text-gray-400">→</span>
//                   )}
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Debt Summary */}
//           <div className="bg-white p-6 rounded-lg border border-gray-200">
//             <h3 className="text-lg font-semibold mb-4">Debt Details</h3>
//             <div className="space-y-3">
//               {results.debtSummary.map((debt) => (
//                 <div key={debt.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
//                   <div>
//                     <p className="font-medium">{debt.name}</p>
//                     <p className="text-sm text-gray-600">
//                       {debt.rate}% APR • Paid off in {debt.monthsPaid} months
//                     </p>
//                   </div>
//                   <div className="text-right">
//                     <p className="font-medium">{formatCurrency(debt.balance)}</p>
//                     <p className="text-sm text-orange-600">
//                       Interest: {formatCurrency(debt.totalInterestPaid)}
//                     </p>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           <button
//             onClick={() => setShowSchedule(!showSchedule)}
//             className="w-full bg-indigo-100 text-indigo-700 py-2 rounded-lg font-medium hover:bg-indigo-200 transition-colors"
//           >
//             {showSchedule ? 'Hide' : 'Show'} Monthly Payment Schedule
//           </button>

//           {showSchedule && (
//             <div className="overflow-x-auto bg-white rounded-lg border border-gray-200">
//               <table className="w-full text-sm">
//                 <thead className="bg-gray-50">
//                   <tr>
//                     <th className="p-3 text-left">Month</th>
//                     {debts.map(d => (
//                       <th key={d.id} className="p-3 text-right">{d.name}</th>
//                     ))}
//                     <th className="p-3 text-right">Total Payment</th>
//                     <th className="p-3 text-right">Remaining Balance</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {results.schedule.map((month, index) => (
//                     <tr key={month.month} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
//                       <td className="p-3 font-medium">{month.month}</td>
//                       {debts.map(d => {
//                         const payment = month.payments.find(p => p.name === d.name);
//                         return (
//                           <td key={d.id} className="p-3 text-right">
//                             {payment ? formatCurrency(payment.payment) : '-'}
//                           </td>
//                         );
//                       })}
//                       <td className="p-3 text-right font-medium">
//                         {formatCurrency(month.totalPayment)}
//                       </td>
//                       <td className="p-3 text-right">
//                         {formatCurrency(month.totalBalance)}
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// };

// export default DebtSnowball;

// app/financial-tools/tools/DebtSnowball.jsx
"use client";
import { useState } from "react";

const DebtSnowball = () => {
  const [debts, setDebts] = useState([
    { id: 1, name: "Credit Card", balance: 50000, rate: 20, minPayment: 2000 },
    { id: 2, name: "Personal Loan", balance: 100000, rate: 15, minPayment: 4000 },
    { id: 3, name: "Car Loan", balance: 200000, rate: 10, minPayment: 5000 },
  ]);
  const [extraPayment, setExtraPayment] = useState(2000);
  const [results, setResults] = useState(null);
  const [showSchedule, setShowSchedule] = useState(false);

  const handleDebtChange = (id, field, value) => {
    setDebts(prev =>
      prev.map(d =>
        d.id === id ? { ...d, [field]: Number(value) } : d
      )
    );
  };

  const calculateSnowball = () => {
    let debtList = debts.map(d => ({ ...d, balance: d.balance }));
    let month = 0;
    let schedule = [];
    let totalInterest = 0;
    let availableExtra = extraPayment;

    while (debtList.some(d => d.balance > 0) && month < 600) {
      month++;
      let monthPayments = [];
      let monthTotal = 0;
      let monthInterest = 0;

      for (let i = 0; i < debtList.length; i++) {
        let d = debtList[i];
        if (d.balance <= 0) continue;

        const monthlyRate = d.rate / 100 / 12;
        const interest = d.balance * monthlyRate;
        let payment = d.minPayment;

        // Apply snowball extra to the first active debt
        if (i === 0) {
          payment += availableExtra;
        }

        if (payment > d.balance + interest) {
          payment = d.balance + interest;
        }

        d.balance = d.balance + interest - payment;
        if (d.balance < 0) d.balance = 0;

        monthPayments.push({ name: d.name, payment });
        monthTotal += payment;
        monthInterest += interest;

        // If debt cleared this month, free up its min payment for next months
        if (d.balance === 0 && i === 0) {
          availableExtra += d.minPayment;
        }
      }

      totalInterest += monthInterest;

      schedule.push({
        month,
        payments: monthPayments,
        totalPayment: monthTotal,
        remainingBalance: debtList.reduce((sum, d) => sum + d.balance, 0),
      });
    }

    setResults({
      months: month,
      totalInterest,
      schedule,
    });
  };

  const formatCurrency = amount => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Debt Snowball Calculator</h2>

      {/* Debts Input Table */}
      <div className="overflow-x-auto bg-white rounded-lg border border-gray-200">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3 text-left">Debt Name</th>
              <th className="p-3 text-right">Balance (₹)</th>
              <th className="p-3 text-right">Rate (%)</th>
              <th className="p-3 text-right">Min Payment (₹)</th>
            </tr>
          </thead>
          <tbody>
            {debts.map(d => (
              <tr key={d.id} className="border-b">
                <td className="p-3">
                  <input
                    type="text"
                    value={d.name}
                    onChange={e => handleDebtChange(d.id, "name", e.target.value)}
                    className="w-full border rounded p-1"
                  />
                </td>
                <td className="p-3 text-right">
                  <input
                    type="number"
                    value={d.balance}
                    onChange={e => handleDebtChange(d.id, "balance", e.target.value)}
                    className="w-full border rounded p-1 text-right"
                  />
                </td>
                <td className="p-3 text-right">
                  <input
                    type="number"
                    value={d.rate}
                    step="0.1"
                    onChange={e => handleDebtChange(d.id, "rate", e.target.value)}
                    className="w-full border rounded p-1 text-right"
                  />
                </td>
                <td className="p-3 text-right">
                  <input
                    type="number"
                    value={d.minPayment}
                    onChange={e => handleDebtChange(d.id, "minPayment", e.target.value)}
                    className="w-full border rounded p-1 text-right"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Extra Payment */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Extra Payment (₹)
        </label>
        <input
          type="number"
          value={extraPayment}
          onChange={e => setExtraPayment(Number(e.target.value))}
          className="w-full p-2 border border-gray-300 rounded-lg"
        />
      </div>

      {/* Calculate Button */}
      <button
        onClick={calculateSnowball}
        className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
      >
        Calculate Snowball
      </button>

      {/* Results */}
      {results && (
        <div className="bg-gray-50 p-6 rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="bg-white p-4 rounded shadow">
              <p className="text-sm text-gray-600">Months to Payoff</p>
              <p className="text-xl font-bold text-green-600">
                {results.months}
              </p>
            </div>
            <div className="bg-white p-4 rounded shadow">
              <p className="text-sm text-gray-600">Total Interest Paid</p>
              <p className="text-xl font-bold text-red-600">
                {formatCurrency(results.totalInterest)}
              </p>
            </div>
          </div>

          {/* Toggle Schedule */}
          <button
            onClick={() => setShowSchedule(!showSchedule)}
            className="w-full bg-indigo-100 text-indigo-700 py-2 rounded-lg font-medium hover:bg-indigo-200 transition"
          >
            {showSchedule ? "Hide" : "Show"} Payment Schedule
          </button>

          {/* Schedule Table */}
          {showSchedule && (
            <div className="overflow-x-auto bg-white rounded-lg border border-gray-200 mt-4">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="p-3 text-left">Month</th>
                    {debts.map(d => (
                      <th key={d.id} className="p-3 text-right">{d.name}</th>
                    ))}
                    <th className="p-3 text-right">Total Payment</th>
                    <th className="p-3 text-right">Remaining Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {results.schedule.map((month, index) => (
                    <tr
                      key={month.month}
                      className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                    >
                      <td className="p-3 font-medium">{month.month}</td>
                      {debts.map(d => {
                        const payment = month.payments.find(p => p.name === d.name);
                        return (
                          <td key={d.id} className="p-3 text-right">
                            {payment ? formatCurrency(payment.payment) : "-"}
                          </td>
                        );
                      })}
                      <td className="p-3 text-right font-medium">
                        {formatCurrency(month.totalPayment)}
                      </td>
                      <td className="p-3 text-right font-medium">
                        {formatCurrency(month.remainingBalance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DebtSnowball;
