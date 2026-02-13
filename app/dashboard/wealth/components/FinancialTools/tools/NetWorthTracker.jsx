// app/financial-tools/tools/NetWorthTracker.jsx
"use client";
import { useState } from "react";

const NetWorthTracker = () => {
  const [inputs, setInputs] = useState({
    assets: 1500000,
    liabilities: 500000,
  });
  const [results, setResults] = useState(null);
  const [detailedView, setDetailedView] = useState(false);

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: Number(value) }));
  };

  const calculateResults = () => {
    const { assets, liabilities } = inputs;
    const netWorth = assets - liabilities;
    
    setResults({
      netWorth,
      debtToAssetRatio: liabilities / assets,
      financialHealth: netWorth > 0 ? "Positive" : "Negative"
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
          <label className="block text-sm font-medium text-gray-700">Total Assets (₹)</label>
          <input
            type="number"
            value={inputs.assets}
            onChange={(e) => handleInputChange('assets', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          <p className="text-xs text-gray-500">Cash, investments, property, vehicles, etc.</p>
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Total Liabilities (₹)</label>
          <input
            type="number"
            value={inputs.liabilities}
            onChange={(e) => handleInputChange('liabilities', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          <p className="text-xs text-gray-500">Loans, credit card debt, mortgages, etc.</p>
        </div>
      </div>
      
      <button
        onClick={calculateResults}
        className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
      >
        Calculate Net Worth
      </button>
      
      {results && (
        <div className="bg-gray-50 p-6 rounded-lg mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <p className="text-sm text-gray-600">Net Worth</p>
              <p className={`text-xl font-bold ${results.netWorth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(results.netWorth)}
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <p className="text-sm text-gray-600">Debt-to-Asset Ratio</p>
              <p className="text-xl font-bold text-blue-600">{(results.debtToAssetRatio * 100).toFixed(1)}%</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <p className="text-sm text-gray-600">Financial Health</p>
              <p className={`text-xl font-bold ${results.financialHealth === "Positive" ? 'text-green-600' : 'text-red-600'}`}>
                {results.financialHealth}
              </p>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h4 className="font-medium text-gray-800 mb-3">Financial Summary</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Assets</span>
                <span className="font-medium text-green-600">{formatCurrency(inputs.assets)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Liabilities</span>
                <span className="font-medium text-red-600">{formatCurrency(inputs.liabilities)}</span>
              </div>
              <div className="flex justify-between border-t pt-2 mt-2">
                <span className="text-gray-800 font-semibold">Net Worth</span>
                <span className={`font-bold ${results.netWorth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(results.netWorth)}
                </span>
              </div>
            </div>
          </div>
          
          <button
            onClick={() => setDetailedView(!detailedView)}
            className="w-full bg-indigo-100 text-indigo-700 py-2 rounded-lg font-medium hover:bg-indigo-200 transition-colors mt-4"
          >
            {detailedView ? 'Hide' : 'Show'} Financial Health Tips
          </button>
          
          {detailedView && (
            <div className="bg-white p-4 rounded-lg shadow-sm mt-4">
              <h4 className="font-medium text-gray-800 mb-3">Financial Health Assessment</h4>
              
              {results.netWorth < 0 ? (
                <div className="bg-red-50 p-3 rounded-lg text-red-800">
                  <p className="font-medium">Negative Net Worth Detected</p>
                  <ul className="text-sm mt-2 space-y-1">
                    <li>• Focus on paying down high-interest debt first</li>
                    <li>• Create a strict budget to reduce expenses</li>
                    <li>• Consider increasing income through side hustles</li>
                    <li>• Avoid taking on new debt</li>
                    <li>• Build a small emergency fund while paying down debt</li>
                  </ul>
                </div>
              ) : results.debtToAssetRatio > 0.5 ? (
                <div className="bg-yellow-50 p-3 rounded-lg text-yellow-800">
                  <p className="font-medium">High Debt Load</p>
                  <ul className="text-sm mt-2 space-y-1">
                    <li>• Your debt represents more than 50% of your assets</li>
                    <li>• Focus on debt reduction strategies</li>
                    <li>• Avoid taking on additional debt</li>
                    <li>• Consider consolidating high-interest debts</li>
                    <li>• Build assets while paying down debt</li>
                  </ul>
                </div>
              ) : (
                <div className="bg-green-50 p-3 rounded-lg text-green-800">
                  <p className="font-medium">Good Financial Health</p>
                  <ul className="text-sm mt-2 space-y-1">
                    <li>• Continue building your asset base</li>
                    <li>• Maintain an emergency fund of 3-6 months expenses</li>
                    <li>• Consider diversifying your investments</li>
                    <li>• Plan for long-term goals like retirement</li>
                    <li>• Regularly review and update your financial plan</li>
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NetWorthTracker;