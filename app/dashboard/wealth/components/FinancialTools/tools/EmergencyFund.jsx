// app/financial-tools/tools/EmergencyFund.jsx
"use client";
import { useState } from "react";

const EmergencyFund = () => {
  const [inputs, setInputs] = useState({
    monthlyExpenses: 30000,
    months: 6,
  });
  const [results, setResults] = useState(null);

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: Number(value) }));
  };

  const calculateResults = () => {
    const { monthlyExpenses, months } = inputs;
    const emergencyFund = monthlyExpenses * months;
    
    setResults({
      emergencyFund,
      recommendedMonths: months >= 6 ? "Adequate" : "Inadequate",
      recommendation: months >= 6 
        ? "Your emergency fund is sufficient to cover unexpected expenses."
        : "Consider building a larger emergency fund (6+ months recommended)."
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
          <label className="block text-sm font-medium text-gray-700">Monthly Essential Expenses (₹)</label>
          <input
            type="number"
            value={inputs.monthlyExpenses}
            onChange={(e) => handleInputChange('monthlyExpenses', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          <p className="text-xs text-gray-500">Include rent, food, utilities, debt payments, and other essentials</p>
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Months of Coverage</label>
          <input
            type="number"
            value={inputs.months}
            onChange={(e) => handleInputChange('months', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          <p className="text-xs text-gray-500">Recommended: 3-6 months for employed, 6-12 months for self-employed</p>
        </div>
      </div>
      
      <button
        onClick={calculateResults}
        className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
      >
        Calculate Emergency Fund
      </button>
      
      {results && (
        <div className="bg-gray-50 p-6 rounded-lg mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Emergency Fund Target</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Required Emergency Fund</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(results.emergencyFund)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Monthly Expenses</p>
                  <p className="text-xl font-medium text-blue-600">{formatCurrency(inputs.monthlyExpenses)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Months Coverage</p>
                  <p className="text-xl font-medium text-purple-600">{inputs.months} months</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Recommendation</h3>
              <div className="space-y-4">
                <div className={`p-3 rounded-lg ${results.recommendedMonths === "Adequate" ? 'bg-green-50 text-green-800' : 'bg-yellow-50 text-yellow-800'}`}>
                  <p className="font-medium">{results.recommendedMonths} Coverage</p>
                  <p className="text-sm mt-1">{results.recommendation}</p>
                </div>
                
                <div className="bg-blue-50 p-3 rounded-lg text-blue-800">
                  <p className="font-medium">Tips for Building Your Emergency Fund</p>
                  <ul className="text-sm mt-2 space-y-1">
                    <li>• Set up automatic transfers to a separate savings account</li>
                    <li>• Save windfalls like tax refunds or bonuses</li>
                    <li>• Reduce discretionary spending temporarily</li>
                    <li>• Keep the fund in a liquid, low-risk account</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmergencyFund;