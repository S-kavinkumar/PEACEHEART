// app/financial-tools/tools/SavingsGoal.jsx
"use client";
import { useState } from "react";

const SavingsGoal = () => {
  const [inputs, setInputs] = useState({
    goal: 500000,
    initial: 50000,
    monthly: 10000,
    rate: 7,
  });
  const [results, setResults] = useState(null);

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: Number(value) }));
  };

  const calculateResults = () => {
    const { goal, initial, monthly, rate } = inputs;
    const monthlyRate = rate / 100 / 12;
    let months = 0;
    let current = initial;
    
    while (current < goal && months < 1200) {
      months++;
      current = current * (1 + monthlyRate) + monthly;
    }
    
    const years = months / 12;
    
    setResults({
      months,
      years,
      finalAmount: current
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Goal Amount (₹)</label>
          <input
            type="number"
            value={inputs.goal}
            onChange={(e) => handleInputChange('goal', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Initial Savings (₹)</label>
          <input
            type="number"
            value={inputs.initial}
            onChange={(e) => handleInputChange('initial', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Monthly Contribution (₹)</label>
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
      </div>
      
      <button
        onClick={calculateResults}
        className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
      >
        Calculate Timeline
      </button>
      
      {results && (
        <div className="bg-gray-50 p-6 rounded-lg mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <p className="text-sm text-gray-600">Time Required</p>
              <p className="text-xl font-bold text-blue-600">{Math.ceil(results.years)} years {Math.ceil(results.months % 12)} months</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <p className="text-sm text-gray-600">Final Amount</p>
              <p className="text-xl font-bold text-green-600">{formatCurrency(results.finalAmount)}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <p className="text-sm text-gray-600">Total Invested</p>
              <p className="text-xl font-bold text-purple-600">{formatCurrency(inputs.initial + (inputs.monthly * results.months))}</p>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h4 className="font-medium text-gray-800 mb-3">Projection Details</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Goal Amount</span>
                <span className="font-medium">{formatCurrency(inputs.goal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Initial Investment</span>
                <span className="font-medium">{formatCurrency(inputs.initial)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Monthly Contribution</span>
                <span className="font-medium">{formatCurrency(inputs.monthly)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Expected Return</span>
                <span className="font-medium">{inputs.rate}% per year</span>
              </div>
              <div className="flex justify-between border-t pt-2 mt-2">
                <span className="text-gray-800 font-semibold">Time to Reach Goal</span>
                <span className="text-blue-600 font-bold">{Math.ceil(results.years)} years {Math.ceil(results.months % 12)} months</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SavingsGoal;