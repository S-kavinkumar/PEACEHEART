// app/financial-tools/tools/EMICalculator.jsx
"use client";
import { useState } from "react";

const EMICalculator = () => {
  const [inputs, setInputs] = useState({
    loanAmount: 1000000,
    interestRate: 8.5,
    loanTenure: 20,
    tenureType: 'years'
  });
  const [results, setResults] = useState(null);
  const [showAmortization, setShowAmortization] = useState(false);

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: field === 'tenureType' ? value : Number(value) }));
  };

  const calculateEMI = () => {
    const { loanAmount, interestRate, loanTenure, tenureType } = inputs;
    const monthlyRate = interestRate / 12 / 100;
    const totalMonths = tenureType === 'years' ? loanTenure * 12 : loanTenure;
    
    // EMI Formula: P * r * (1 + r)^n / ((1 + r)^n - 1)
    const emi = loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths) / 
                (Math.pow(1 + monthlyRate, totalMonths) - 1);
    
    const totalAmount = emi * totalMonths;
    const totalInterest = totalAmount - loanAmount;
    
    // Generate amortization schedule (yearly summary)
    const amortization = [];
    let remainingPrincipal = loanAmount;
    
    for (let year = 1; year <= (tenureType === 'years' ? loanTenure : Math.ceil(loanTenure / 12)); year++) {
      let yearlyPrincipal = 0;
      let yearlyInterest = 0;
      const monthsInYear = Math.min(12, totalMonths - (year - 1) * 12);
      
      for (let month = 1; month <= monthsInYear; month++) {
        const interestPayment = remainingPrincipal * monthlyRate;
        const principalPayment = emi - interestPayment;
        
        yearlyInterest += interestPayment;
        yearlyPrincipal += principalPayment;
        remainingPrincipal -= principalPayment;
      }
      
      amortization.push({
        year,
        principal: yearlyPrincipal,
        interest: yearlyInterest,
        totalPayment: yearlyPrincipal + yearlyInterest,
        balance: Math.max(0, remainingPrincipal)
      });
    }
    
    setResults({
      emi,
      totalAmount,
      totalInterest,
      amortization
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (value) => {
    return `${value.toFixed(1)}%`;
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Loan Amount (₹)</label>
          <input
            type="number"
            value={inputs.loanAmount}
            onChange={(e) => handleInputChange('loanAmount', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Interest Rate (% p.a.)</label>
          <input
            type="number"
            step="0.1"
            value={inputs.interestRate}
            onChange={(e) => handleInputChange('interestRate', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Loan Tenure</label>
          <div className="flex gap-2">
            <input
              type="number"
              value={inputs.loanTenure}
              onChange={(e) => handleInputChange('loanTenure', e.target.value)}
              className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            <select
              value={inputs.tenureType}
              onChange={(e) => handleInputChange('tenureType', e.target.value)}
              className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="years">Years</option>
              <option value="months">Months</option>
            </select>
          </div>
        </div>
      </div>
      
      <button
        onClick={calculateEMI}
        className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
      >
        Calculate EMI
      </button>
      
      {results && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-6 rounded-lg">
            <div className="text-center mb-4">
              <p className="text-sm text-gray-600 mb-2">Monthly EMI</p>
              <p className="text-4xl font-bold text-indigo-600">{formatCurrency(results.emi)}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <p className="text-sm text-gray-600">Principal Amount</p>
                <p className="text-xl font-bold text-gray-800">{formatCurrency(inputs.loanAmount)}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {formatPercentage((inputs.loanAmount / results.totalAmount) * 100)} of total
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <p className="text-sm text-gray-600">Total Interest</p>
                <p className="text-xl font-bold text-orange-600">{formatCurrency(results.totalInterest)}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {formatPercentage((results.totalInterest / results.totalAmount) * 100)} of total
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <p className="text-sm text-gray-600">Total Amount</p>
                <p className="text-xl font-bold text-green-600">{formatCurrency(results.totalAmount)}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Over {inputs.loanTenure} {inputs.tenureType}
                </p>
              </div>
            </div>
          </div>
          
          {/* Visual Breakdown */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold mb-4">Payment Breakdown</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-600">Principal</span>
                  <span className="text-sm font-medium">{formatCurrency(inputs.loanAmount)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-blue-500 h-3 rounded-full"
                    style={{ width: `${(inputs.loanAmount / results.totalAmount) * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-600">Interest</span>
                  <span className="text-sm font-medium">{formatCurrency(results.totalInterest)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-orange-500 h-3 rounded-full"
                    style={{ width: `${(results.totalInterest / results.totalAmount) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
          
          <button
            onClick={() => setShowAmortization(!showAmortization)}
            className="w-full bg-indigo-100 text-indigo-700 py-2 rounded-lg font-medium hover:bg-indigo-200 transition-colors"
          >
            {showAmortization ? 'Hide' : 'Show'} Amortization Schedule
          </button>
          
          {showAmortization && (
            <div className="overflow-x-auto bg-white rounded-lg border border-gray-200">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="p-3 text-left">Year</th>
                    <th className="p-3 text-right">Principal</th>
                    <th className="p-3 text-right">Interest</th>
                    <th className="p-3 text-right">Total Payment</th>
                    <th className="p-3 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {results.amortization.map((row, index) => (
                    <tr key={row.year} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="p-3 font-medium">{row.year}</td>
                      <td className="p-3 text-right">{formatCurrency(row.principal)}</td>
                      <td className="p-3 text-right text-orange-600">{formatCurrency(row.interest)}</td>
                      <td className="p-3 text-right">{formatCurrency(row.totalPayment)}</td>
                      <td className="p-3 text-right font-medium">{formatCurrency(row.balance)}</td>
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

export default EMICalculator;