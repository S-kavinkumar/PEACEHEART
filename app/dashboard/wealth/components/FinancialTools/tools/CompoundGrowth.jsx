// app/financial-tools/tools/CompoundGrowth.jsx
"use client";
import { useState } from "react";

const CompoundGrowth = () => {
  const [inputs, setInputs] = useState({
    principal: 10000,
    rate: 8,
    years: 10,
    monthlyAddition: 0,
  });
  const [results, setResults] = useState(null);
  const [showBreakdown, setShowBreakdown] = useState(false);

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: Number(value) }));
  };

  const calculateResults = () => {
    const { principal, rate, years, monthlyAddition } = inputs;
    const yearlyData = [];
    let currentValue = principal;
    const yearlyAddition = monthlyAddition * 12;
    
    for (let year = 1; year <= years; year++) {
      const interest = currentValue * (rate / 100);
      currentValue += interest + yearlyAddition;
      yearlyData.push({
        year,
        principal: year === 1 ? principal : yearlyData[year-2].total,
        interest,
        addition: yearlyAddition,
        total: currentValue
      });
    }
    
    setResults({
      finalValue: currentValue,
      totalInterest: currentValue - principal - (yearlyAddition * years),
      yearlyData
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
          <label className="block text-sm font-medium text-gray-700">Initial Investment (₹)</label>
          <input
            type="number"
            value={inputs.principal}
            onChange={(e) => handleInputChange('principal', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Annual Interest Rate (%)</label>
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
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Monthly Addition (₹) <span className="text-gray-400">(Optional)</span></label>
          <input
            type="number"
            value={inputs.monthlyAddition}
            onChange={(e) => handleInputChange('monthlyAddition', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
      </div>
      
      <button
        onClick={calculateResults}
        className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
      >
        Calculate Growth
      </button>
      
      {results && (
        <div className="bg-gray-50 p-6 rounded-lg mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <p className="text-sm text-gray-600">Final Value</p>
              <p className="text-xl font-bold text-green-600">{formatCurrency(results.finalValue)}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <p className="text-sm text-gray-600">Total Interest</p>
              <p className="text-xl font-bold text-blue-600">{formatCurrency(results.totalInterest)}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <p className="text-sm text-gray-600">Total Invested</p>
              <p className="text-xl font-bold text-purple-600">{formatCurrency(inputs.principal + (inputs.monthlyAddition * 12 * inputs.years))}</p>
            </div>
          </div>
          
          <button
            onClick={() => setShowBreakdown(!showBreakdown)}
            className="w-full bg-indigo-100 text-indigo-700 py-2 rounded-lg font-medium hover:bg-indigo-200 transition-colors mb-4"
          >
            {showBreakdown ? 'Hide' : 'Show'} Year-by-Year Breakdown
          </button>
          
          {showBreakdown && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-3">Year</th>
                    <th className="p-3">Principal</th>
                    <th className="p-3">Interest</th>
                    <th className="p-3">Additions</th>
                    <th className="p-3">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {results.yearlyData.map((data) => (
                    <tr key={data.year} className="border-b hover:bg-gray-50">
                      <td className="p-3 font-medium">{data.year}</td>
                      <td className="p-3">{formatCurrency(data.principal)}</td>
                      <td className="p-3 text-blue-600">{formatCurrency(data.interest)}</td>
                      <td className="p-3">{formatCurrency(data.addition)}</td>
                      <td className="p-3 font-bold">{formatCurrency(data.total)}</td>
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

export default CompoundGrowth;