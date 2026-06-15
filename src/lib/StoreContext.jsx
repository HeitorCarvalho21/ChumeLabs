import React, { createContext, useContext, useState, useEffect } from 'react';

const StoreContext = createContext();

const defaultSettings = {
  darkMode: false,
  hiddenCategories: [],
  footSize: null,
};

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('chume_settings');
    return saved ? JSON.parse(saved) : defaultSettings;
  });

  const [viewedCategories, setViewedCategories] = useState([]);

  useEffect(() => {
    localStorage.setItem('chume_settings', JSON.stringify(settings));
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings]);

  const updateSettings = (updates) => {
    setSettings(prev => ({ ...prev, ...updates }));
  };

  const trackCategory = (category) => {
    setViewedCategories(prev => {
      if (!prev.includes(category)) return [...prev, category];
      return prev;
    });
  };

  return (
    <StoreContext.Provider value={{
      settings,
      updateSettings,
      viewedCategories,
      trackCategory,
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}