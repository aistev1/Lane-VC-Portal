import React, { createContext, useContext, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const SettingsContext = createContext();

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

// Currency conversion service
const fetchExchangeRates = async (baseCurrency = 'USD') => {
  try {
    const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${baseCurrency}`);
    const data = await response.json();
    return data.rates;
  } catch (error) {
    console.error('Failed to fetch exchange rates:', error);
    return null;
  }
};

export const SettingsProvider = ({ children }) => {
  const { i18n } = useTranslation();
  const [language, setLanguage] = useState('en');
  const [currency, setCurrency] = useState('USD');
  const [exchangeRates, setExchangeRates] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedLanguage = localStorage.getItem('language');
    const savedCurrency = localStorage.getItem('currency');
    
    if (savedLanguage) {
      setLanguage(savedLanguage);
      i18n.changeLanguage(savedLanguage);
    }
    
    if (savedCurrency) {
      setCurrency(savedCurrency);
      loadExchangeRates(savedCurrency);
    } else {
      loadExchangeRates('USD');
    }
  }, [i18n]);

  const loadExchangeRates = async (baseCurrency) => {
    setLoading(true);
    const rates = await fetchExchangeRates(baseCurrency);
    if (rates) {
      setExchangeRates(rates);
    }
    setLoading(false);
  };

  const changeLanguage = (newLanguage) => {
    setLanguage(newLanguage);
    i18n.changeLanguage(newLanguage);
    localStorage.setItem('language', newLanguage);
  };

  const changeCurrency = async (newCurrency) => {
    setCurrency(newCurrency);
    localStorage.setItem('currency', newCurrency);
    await loadExchangeRates(newCurrency);
  };

  const convertCurrency = (amount, fromCurrency = 'USD', toCurrency = currency) => {
    if (!exchangeRates || fromCurrency === toCurrency) return amount;
    
    // If converting from USD to target currency
    if (fromCurrency === 'USD') {
      return amount * (exchangeRates[toCurrency] || 1);
    }
    
    // If converting from target currency to USD
    if (toCurrency === 'USD') {
      return amount / (exchangeRates[fromCurrency] || 1);
    }
    
    // Convert through USD as base
    const usdAmount = amount / (exchangeRates[fromCurrency] || 1);
    return usdAmount * (exchangeRates[toCurrency] || 1);
  };

  const formatCurrency = (amount, targetCurrency = currency) => {
    const convertedAmount = convertCurrency(amount, 'USD', targetCurrency);
    
    const currencySymbols = {
      USD: '$',
      EUR: '€',
      GBP: '£',
      JPY: '¥',
      CAD: 'C$',
      AUD: 'A$',
      CHF: 'CHF',
      CNY: '¥',
      INR: '₹'
    };
    
    const symbol = currencySymbols[targetCurrency] || targetCurrency;
    return `${symbol}${convertedAmount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };

  return (
    <SettingsContext.Provider value={{ 
      language, 
      changeLanguage,
      currency,
      changeCurrency,
      convertCurrency,
      formatCurrency,
      exchangeRates,
      loading
    }}>
      {children}
    </SettingsContext.Provider>
  );
};
