import { useState, useEffect } from 'react';

export const useCountry = () => {
  const [country, setCountry] = useState<string>('Nigeria');

  useEffect(() => {
    const stored = localStorage.getItem('selected-country');
    if (stored) {
      setCountry(stored);
    }
  }, []);

  const updateCountry = (newCountry: string) => {
    setCountry(newCountry);
    localStorage.setItem('selected-country', newCountry);
  };

  return { country, setCountry: updateCountry };
};
