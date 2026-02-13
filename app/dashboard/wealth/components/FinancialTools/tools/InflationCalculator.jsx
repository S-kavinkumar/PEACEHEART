// app/financial-tools/tools/InflationCalculator.jsx
"use client";
import { useState } from "react";

const InflationCalculator = () => {
  const [inputs, setInputs] = useState({
    amount: 100000,
    rate: 6,
    years: 10,
  });
  const [results, setResults] = useState(null);

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: Number(value) }));
  };

  const calculateResults = () => {
    const { amount, rate, years } = inputs;
    const futureValue = amount / Math.pow(1 + rate/100, years);
    const purchasingPowerLoss = amount - futureValue;
    
    setResults({
      futureValue,
      purchasingPowerLoss,
      equivalentAmount: amount * Math.pow(1 + rate/100, years)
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
          <label className="block text-sm font-medium text-gray-700">Current Amount (₹)</label>
          <input
            type="number"
            value={inputs.amount}
            onChange={(e) => handleInputChange('amount', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Inflation Rate (%)</label>
          <input
            type="number"
            step="0.1"
            value={inputs.rate}
            onChange={(e) => handleInputChange('rate', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Time Period (Years)</label>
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
        Calculate Inflation Impact
      </button>
      
      {results && (
        <div className="bg-gray-50 p-6 rounded-lg mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Future Purchasing Power</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Today's Value</p>
                  <p className="text-xl font-bold text-green-600">{formatCurrency(inputs.amount)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Future Equivalent</p>
                  <p className="text-xl font-bold text-blue-600">{formatCurrency(results.futureValue)}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Will have the same purchasing power as {formatCurrency(inputs.amount)} today
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Purchasing Power Loss</p>
                  <p className="text-xl font-bold text-red-600">{formatCurrency(results.purchasingPowerLoss)}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Future Value Equivalent</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Future Value Needed</p>
                  <p className="text-xl font-bold text-purple-600">{formatCurrency(results.equivalentAmount)}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    To have the same purchasing power as {formatCurrency(inputs.amount)} today
                  </p>
                </div>
                <div className="bg-yellow-50 p-3 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    <span className="font-semibold">Note:</span> Inflation reduces your money's purchasing power over time.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InflationCalculator;