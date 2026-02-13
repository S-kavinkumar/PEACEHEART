"use client";
import { useState } from "react";

const LumpSumCalculator = () => {
  const [inputs, setInputs] = useState({
    principal: 100000,
    rate: 8,
    years: 10,
    compounding: 1, // annually
  });
  const [results, setResults] = useState(null);
  const [showBreakdown, setShowBreakdown] = useState(false);

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: Number(value) }));
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateResults = () => {
    const { principal, rate, years, compounding } = inputs;
    const yearlyData = [];
    let currentValue = principal;

    for (let year = 1; year <= years; year++) {
      const interest = currentValue * (rate / 100);
      currentValue += interest;
      yearlyData.push({
        year,
        startValue: year === 1 ? principal : yearlyData[year - 2].endValue,
        interest,
        endValue: currentValue,
      });
    }

    setResults({
      finalValue: currentValue,
      totalInterest: currentValue - principal,
      yearlyData,
    });
  };

  return (
    <div className="space-y-6">
      {/* Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Initial Investment (₹)
          </label>
          <input
            type="number"
            value={inputs.principal}
            onChange={(e) => handleInputChange("principal", e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Annual Interest Rate (%)
          </label>
          <input
            type="number"
            step="0.1"
            value={inputs.rate}
            onChange={(e) => handleInputChange("rate", e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Time Period (Years)
          </label>
          <input
            type="number"
            value={inputs.years}
            onChange={(e) => handleInputChange("years", e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Button */}
      <button
        onClick={calculateResults}
        className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
      >
        Calculate Lump Sum Growth
      </button>

      {/* Results */}
      {results && (
        <div className="bg-gray-50 p-6 rounded-lg mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <p className="text-sm text-gray-600">Final Value</p>
              <p className="text-xl font-bold text-green-600">
                {formatCurrency(results.finalValue)}
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <p className="text-sm text-gray-600">Total Interest Earned</p>
              <p className="text-xl font-bold text-blue-600">
                {formatCurrency(results.totalInterest)}
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <p className="text-sm text-gray-600">Total Invested</p>
              <p className="text-xl font-bold text-purple-600">
                {formatCurrency(inputs.principal)}
              </p>
            </div>
          </div>

          {/* Breakdown Toggle */}
          <button
            onClick={() => setShowBreakdown(!showBreakdown)}
            className="w-full bg-indigo-100 text-indigo-700 py-2 rounded-lg font-medium hover:bg-indigo-200 transition-colors mb-4"
          >
            {showBreakdown ? "Hide" : "Show"} Yearly Breakdown
          </button>

          {showBreakdown && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-3">Year</th>
                    <th className="p-3">Start Value</th>
                    <th className="p-3">Interest</th>
                    <th className="p-3">End Value</th>
                  </tr>
                </thead>
                <tbody>
                  {results.yearlyData.map((data) => (
                    <tr
                      key={data.year}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="p-3 font-medium">{data.year}</td>
                      <td className="p-3">{formatCurrency(data.startValue)}</td>
                      <td className="p-3 text-blue-600">{formatCurrency(data.interest)}</td>
                      <td className="p-3 font-bold">{formatCurrency(data.endValue)}</td>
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

export default LumpSumCalculator;
