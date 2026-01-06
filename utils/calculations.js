const calculations = {
  calculateFundingPercentage: (currentFunding, budget) => {
    return Math.round((currentFunding / budget) * 100);
  },

  calculateSharePrice: (budget, totalShares = 1000000) => {
    return budget / totalShares;
  },

  calculateShares: (investmentAmount, sharePrice) => {
    return Math.floor(investmentAmount / sharePrice);
  },

  calculateROI: (currentValue, initialInvestment) => {
    return ((currentValue - initialInvestment) / initialInvestment) * 100;
  },

  formatCurrency: (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }
};

module.exports = calculations;