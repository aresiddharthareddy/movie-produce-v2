const validation = {
  isValidEmail: (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
  
  isValidPassword: (password) => password && password.length >= 6,
  
  isPositiveNumber: (value) => !isNaN(value) && parseFloat(value) > 0,
  
  sanitizeString: (str) => str ? str.trim().replace(/[<>]/g, '') : '',
  
  validateInvestment: (amount, movieBudget, currentFunding) => {
    if (!validation.isPositiveNumber(amount)) return { valid: false, error: 'Invalid amount' };
    if (parseFloat(amount) < 100) return { valid: false, error: 'Minimum investment is $100' };
    if (parseFloat(currentFunding) + parseFloat(amount) > parseFloat(movieBudget)) {
      return { valid: false, error: 'Investment exceeds movie budget' };
    }
    return { valid: true };
  }
};

module.exports = validation;