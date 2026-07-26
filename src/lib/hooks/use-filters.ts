import { useState } from 'react';

export const useFilters = () => {
  const [filters, setFilters] = useState({
    employmentType: [],
    experienceLevel: [],
    location: '',
    salaryRange: '',
  });

  const updateFilters = (newFilters: Partial<typeof filters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const resetFilters = () => {
    setFilters({
      employmentType: [],
      experienceLevel: [],
      location: '',
      salaryRange: '',
    });
  };

  return { filters, updateFilters, resetFilters };
};
