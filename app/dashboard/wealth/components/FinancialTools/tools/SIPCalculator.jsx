// app/financial-tools/tools/SIPCalculator.jsx
"use client";
import { useState } from "react";

const SIPCalculator = () => {
  const [inputs, setInputs] = useState({
    monthly: 5000,
    rate: 12,
    years: 10,
  });
  const [results, setResults] = useState(null);

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: Number(value) }));
  };

  const calculateResults = () => {
    const { monthly, rate, years } = inputs;
    const monthlyRate = rate / 100 / 12;
    const months = years * 12;
    const futureValue = monthly * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
    const totalInvested = monthly * months;
    const wealthGained = futureValue - totalInvested;
    
    setResults({
      futureValue,
      totalInvested,
      wealthGained
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Monthly Investment (₹)</label>
          <input
            type="number"
            value={inputs.monthly}
            onChange={(e) => handleInputChange('monthly', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Expected Annual Return (%)</label>
          <input
            type="number"
            step="0.1"
            value={inputs.rate}
            onChange={(e) => handleInputChange('rate', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Investment Period (Years)</label>
          <input
            type="number"
            value={inputs.years}
            onChange={(e) => handleInputChange('years', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
      </div>
      
      <button
        onClick={calculateResults}
        className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
      >
        Calculate SIP Growth
      </button>
      
      {results && (
        <div className="bg-gray-50 p-6 rounded-lg mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <p className="text-sm text-gray-600">Invested Amount</p>
              <p className="text-xl font-bold text-blue-600">{formatCurrency(results.totalInvested)}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <p className="text-sm text-gray-600">Est. Returns</p>
              <p className="text-xl font-bold text-green-600">{formatCurrency(results.wealthGained)}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <p className="text-sm text-gray-600">Total Value</p>
              <p className="text-xl font-bold text-purple-600">{formatCurrency(results.futureValue)}</p>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h4 className="font-medium text-gray-800 mb-3">Summary</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Monthly Investment</span>
                <span className="font-medium">{formatCurrency(inputs.monthly)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Investment</span>
                <span className="font-medium">{formatCurrency(results.totalInvested)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Wealth Gained</span>
                <span className="font-medium text-green-600">{formatCurrency(results.wealthGained)}</span>
              </div>
              <div className="flex justify-between border-t pt-2 mt-2">
                <span className="text-gray-800 font-semibold">Total Value</span>
                <span className="text-purple-600 font-bold">{formatCurrency(results.futureValue)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SIPCalculator;