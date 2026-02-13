// app/financial-tools/tools/RetirementCalculator.jsx
"use client";
import { useState } from "react";

const RetirementCalculator = () => {
  const [inputs, setInputs] = useState({
    currentAge: 30,
    retirementAge: 60,
    lifeExpectancy: 80,
    monthlyExpenses: 50000,
    currentSavings: 500000,
    monthlySavings: 15000,
    inflationRate: 6,
    preRetirementReturn: 12,
    postRetirementReturn: 8
  });
  const [results, setResults] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: Number(value) }));
  };

  const calculateRetirement = () => {
    const {
      currentAge, retirementAge, lifeExpectancy, monthlyExpenses,
      currentSavings, monthlySavings, inflationRate, 
      preRetirementReturn, postRetirementReturn
    } = inputs;
    
    const yearsToRetirement = retirementAge - currentAge;
    const retirementYears = lifeExpectancy - retirementAge;
    const annualExpenses = monthlyExpenses * 12;
    
    // Calculate expenses at retirement (adjusted for inflation)
    const expensesAtRetirement = annualExpenses * Math.pow(1 + inflationRate/100, yearsToRetirement);
    
    // Calculate required corpus at retirement (using post-retirement return and inflation)
    const realReturnPostRetirement = ((1 + postRetirementReturn/100) / (1 + inflationRate/100) - 1);
    let requiredCorpus = 0;
    
    if (realReturnPostRetirement > 0) {
      // PV of growing annuity formula
      requiredCorpus = expensesAtRetirement * 
        (1 - Math.pow((1 + inflationRate/100)/(1 + postRetirementReturn/100), retirementYears)) /
        (postRetirementReturn/100 - inflationRate/100);
    } else {
      // If real return is negative or zero, simple calculation
      requiredCorpus = expensesAtRetirement * retirementYears;
    }
    
    // Calculate future value of current savings
    const futureValueCurrentSavings = currentSavings * 
      Math.pow(1 + preRetirementReturn/100, yearsToRetirement);
    
    // Calculate future value of monthly savings (SIP)
    const monthlyReturn = preRetirementReturn / 12 / 100;
    const totalMonths = yearsToRetirement * 12;
    const futureValueMonthlySavings = monthlySavings * 
      ((Math.pow(1 + monthlyReturn, totalMonths) - 1) / monthlyReturn) * (1 + monthlyReturn);
    
    const projectedCorpus = futureValueCurrentSavings + futureValueMonthlySavings;
    const shortfall = Math.max(0, requiredCorpus - projectedCorpus);
    
    // Calculate required additional monthly savings to meet shortfall
    let additionalMonthlySavings = 0;
    if (shortfall > 0) {
      additionalMonthlySavings = shortfall / 
        (((Math.pow(1 + monthlyReturn, totalMonths) - 1) / monthlyReturn) * (1 + monthlyReturn));
    }
    
    // Generate year-by-year projection
    const yearlyProjection = [];
    let currentCorpus = currentSavings;
    
    for (let year = 1; year <= yearsToRetirement; year++) {
      const yearStartCorpus = currentCorpus;
      const yearlyContribution = monthlySavings * 12;
      const yearlyReturn = (currentCorpus + yearlyContribution/2) * (preRetirementReturn/100);
      currentCorpus = yearStartCorpus + yearlyContribution + yearlyReturn;
      
      yearlyProjection.push({
        year,
        age: currentAge + year,
        startCorpus: yearStartCorpus,
        contribution: yearlyContribution,
        returns: yearlyReturn,
        endCorpus: currentCorpus
      });
    }
    
    setResults({
      requiredCorpus,
      projectedCorpus,
      shortfall,
      expensesAtRetirement,
      additionalMonthlySavings,
      futureValueCurrentSavings,
      futureValueMonthlySavings,
      yearlyProjection,
      totalContributions: currentSavings + (monthlySavings * 12 * yearsToRetirement),
      totalReturns: projectedCorpus - (currentSavings + monthlySavings * 12 * yearsToRetirement)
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
          <label className="block text-sm font-medium text-gray-700">Current Age</label>
          <input
            type="number"
            value={inputs.currentAge}
            onChange={(e) => handleInputChange('currentAge', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Retirement Age</label>
          <input
            type="number"
            value={inputs.retirementAge}
            onChange={(e) => handleInputChange('retirementAge', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Life Expectancy</label>
          <input
            type="number"
            value={inputs.lifeExpectancy}
            onChange={(e) => handleInputChange('lifeExpectancy', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Monthly Expenses Today (₹)</label>
          <input
            type="number"
            value={inputs.monthlyExpenses}
            onChange={(e) => handleInputChange('monthlyExpenses', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Current Savings (₹)</label>
          <input
            type="number"
            value={inputs.currentSavings}
            onChange={(e) => handleInputChange('currentSavings', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Monthly Savings (₹)</label>
          <input
            type="number"
            value={inputs.monthlySavings}
            onChange={(e) => handleInputChange('monthlySavings', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Inflation Rate (%)</label>
          <input
            type="number"
            step="0.1"
            value={inputs.inflationRate}
            onChange={(e) => handleInputChange('inflationRate', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Pre-Retirement Return (%)</label>
          <input
            type="number"
            step="0.1"
            value={inputs.preRetirementReturn}
            onChange={(e) => handleInputChange('preRetirementReturn', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Post-Retirement Return (%)</label>
          <input
            type="number"
            step="0.1"
            value={inputs.postRetirementReturn}
            onChange={(e) => handleInputChange('postRetirementReturn', e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>
      
      <button
        onClick={calculateRetirement}
        className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
      >
        Calculate Retirement Needs
      </button>
      
      {results && (
        <div className="space-y-6">
          {/* Main Results */}
          <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Retirement Summary</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <p className="text-sm text-gray-600">Required Corpus at Retirement</p>
                <p className="text-2xl font-bold text-purple-600">{formatCurrency(results.requiredCorpus)}</p>
                <p className="text-xs text-gray-500 mt-1">To maintain lifestyle for {inputs.lifeExpectancy - inputs.retirementAge} years</p>
              </div>
              
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <p className="text-sm text-gray-600">Projected Corpus</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(results.projectedCorpus)}</p>
                <p className="text-xs text-gray-500 mt-1">Based on current savings plan</p>
              </div>
            </div>
            
            {results.shortfall > 0 ? (
              <div className="mt-4 bg-red-50 border border-red-200 p-4 rounded-lg">
                <p className="text-sm font-medium text-red-800">Retirement Shortfall</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(results.shortfall)}</p>
                <p className="text-sm text-red-700 mt-2">
                  Additional monthly savings needed: <span className="font-bold">{formatCurrency(results.additionalMonthlySavings)}</span>
                </p>
              </div>
            ) : (
              <div className="mt-4 bg-green-50 border border-green-200 p-4 rounded-lg">
                <p className="text-sm font-medium text-green-800">You're on track! 🎉</p>
                <p className="text-lg font-bold text-green-600">
                  Surplus: {formatCurrency(results.projectedCorpus - results.requiredCorpus)}
                </p>
              </div>
            )}
          </div>
          
          {/* Additional Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <p className="text-sm text-gray-600">Monthly Expenses at Retirement</p>
              <p className="text-xl font-bold text-orange-600">{formatCurrency(results.expensesAtRetirement / 12)}</p>
              <p className="text-xs text-gray-500 mt-1">Adjusted for {inputs.inflationRate}% inflation</p>
            </div>
            
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <p className="text-sm text-gray-600">Growth of Current Savings</p>
              <p className="text-xl font-bold text-blue-600">{formatCurrency(results.futureValueCurrentSavings)}</p>
              <p className="text-xs text-gray-500 mt-1">By retirement age</p>
            </div>
            
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <p className="text-sm text-gray-600">Growth of Monthly Savings</p>
              <p className="text-xl font-bold text-indigo-600">{formatCurrency(results.futureValueMonthlySavings)}</p>
              <p className="text-xs text-gray-500 mt-1">SIP accumulation</p>
            </div>
          </div>
          
          {/* Corpus Breakdown */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold mb-4">Corpus Composition</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-600">Total Contributions</span>
                  <span className="text-sm font-medium">{formatCurrency(results.totalContributions)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-blue-500 h-3 rounded-full"
                    style={{ width: `${(results.totalContributions / results.projectedCorpus) * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-600">Investment Returns</span>
                  <span className="text-sm font-medium">{formatCurrency(results.totalReturns)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-green-500 h-3 rounded-full"
                    style={{ width: `${(results.totalReturns / results.projectedCorpus) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
          
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="w-full bg-indigo-100 text-indigo-700 py-2 rounded-lg font-medium hover:bg-indigo-200 transition-colors"
          >
            {showDetails ? 'Hide' : 'Show'} Year-by-Year Projection
          </button>
          
          {showDetails && (
            <div className="overflow-x-auto bg-white rounded-lg border border-gray-200">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="p-3 text-left">Year</th>
                    <th className="p-3 text-left">Age</th>
                    <th className="p-3 text-right">Opening Balance</th>
                    <th className="p-3 text-right">Contribution</th>
                    <th className="p-3 text-right">Returns</th>
                    <th className="p-3 text-right">Closing Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {results.yearlyProjection.slice(0, 10).map((row, index) => (
                    <tr key={row.year} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="p-3">{row.year}</td>
                      <td className="p-3">{row.age}</td>
                      <td className="p-3 text-right">{formatCurrency(row.startCorpus)}</td>
                      <td className="p-3 text-right">{formatCurrency(row.contribution)}</td>
                      <td className="p-3 text-right text-green-600">{formatCurrency(row.returns)}</td>
                      <td className="p-3 text-right font-medium">{formatCurrency(row.endCorpus)}</td>
                    </tr>
                  ))}
                  {results.yearlyProjection.length > 10 && (
                    <tr className="bg-gray-100">
                      <td colSpan="6" className="p-3 text-center text-gray-600">
                        ... and {results.yearlyProjection.length - 10} more years
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RetirementCalculator;