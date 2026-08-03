'use client';

import { useEffect, useRef } from 'react';
import Choices from 'choices.js';
import 'choices.js/public/assets/styles/choices.min.css';

interface ChoicesSelectProps {
  value?: string;
  onChange?: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function ChoicesSelect({
  value,
  onChange,
  options,
  placeholder = 'Select an option...',
  className = '',
  disabled = false,
}: ChoicesSelectProps) {
  const selectRef = useRef<HTMLSelectElement>(null);
  const choicesInstance = useRef<Choices | null>(null);

  useEffect(() => {
    if (!selectRef.current) return;

    // Destroy existing instance
    if (choicesInstance.current) {
      choicesInstance.current.destroy();
      choicesInstance.current = null;
    }

    try {
      // Create Choices instance with minimal config
      const choices = new Choices(selectRef.current, {
        searchEnabled: false,
        shouldSort: false,
        placeholderValue: placeholder,
        placeholder: true,
        itemSelectText: '',
        noResultsText: 'No results found',
        noChoicesText: 'No options available',
        removeItemButton: false,
        allowHTML: false,
        renderSelectedChoices: 'auto',
      });

      choicesInstance.current = choices;

      // Set initial value
      if (value) {
        choices.setChoiceByValue(value);
      }

      // Handle change events
      selectRef.current.addEventListener('change', (e) => {
        const target = e.target as HTMLSelectElement;
        if (onChange) {
          onChange(target.value);
        }
      });
    } catch (error) {
      console.error('Choices.js initialization error:', error);
    }

    return () => {
      if (choicesInstance.current) {
        try {
          choicesInstance.current.destroy();
        } catch (e) {
          // Ignore destroy errors
        }
        choicesInstance.current = null;
      }
    };
  }, [options, placeholder, disabled]);

  // Update value when prop changes
  useEffect(() => {
    if (!choicesInstance.current || !value) return;
    try {
      choicesInstance.current.setChoiceByValue(value);
    } catch (e) {
      // Ignore
    }
  }, [value]);

  // Update disabled state
  useEffect(() => {
    if (!choicesInstance.current) return;
    try {
      if (disabled) {
        choicesInstance.current.disable();
      } else {
        choicesInstance.current.enable();
      }
    } catch (e) {
      // Ignore
    }
  }, [disabled]);

  return (
    <div className={`w-full ${className}`}>
      <select
        ref={selectRef}
        className="w-full h-12 rounded-2xl bg-background/60 border border-white/10 px-4 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
        disabled={disabled}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}