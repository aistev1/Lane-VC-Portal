import { useState, useEffect } from 'react';

// Utility for handling search context from admin search
export const getSearchContext = () => {
  try {
    const context = sessionStorage.getItem('searchContext');
    if (context) {
      sessionStorage.removeItem('searchContext'); // Clear after reading
      return JSON.parse(context);
    }
  } catch (error) {
    console.error('Error reading search context:', error);
  }
  return null;
};

export const clearSearchContext = () => {
  sessionStorage.removeItem('searchContext');
};

// Hook for React components
export const useSearchContext = () => {
  const [searchContext, setSearchContext] = useState(null);
  
  useEffect(() => {
    const context = getSearchContext();
    if (context) {
      setSearchContext(context);
      // Auto-clear after 5 seconds
      setTimeout(() => setSearchContext(null), 5000);
    }
  }, []);
  
  return searchContext;
};