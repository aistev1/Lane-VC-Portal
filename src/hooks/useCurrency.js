import { useSettings } from '../contexts/SettingsContext';

export const useCurrency = () => {
  const { formatCurrency, convertCurrency, currency } = useSettings();
  
  return {
    formatCurrency,
    convertCurrency,
    currency,
    // Helper function for displaying amounts
    displayAmount: (amount, fromCurrency = 'USD') => {
      return formatCurrency(amount, currency);
    }
  };
};