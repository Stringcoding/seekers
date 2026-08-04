'use client';

import { useEffect, useRef, useState } from 'react';
import Choices from 'choices.js';
import 'choices.js/public/assets/styles/choices.min.css';
import { cn } from '@/lib/utils/cn';

interface ChoicesSelectProps {
  value?: string;
  onChange?: (value: string) => void;
  options: { value: string; label: string; [key: string]: any }[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  searchEnabled?: boolean;
  clearable?: boolean;
}

export function ChoicesSelect({
  value,
  onChange,
  options,
  placeholder = 'Select an option...',
  className,
  disabled = false,
  searchEnabled = true,
  clearable = false,
}: ChoicesSelectProps) {
  const selectRef = useRef<HTMLSelectElement | null>(null);
  const choicesInstance = useRef<Choices | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!selectRef.current) return;

    // Destroy existing instance
    if (choicesInstance.current) {
      choicesInstance.current.destroy();
      choicesInstance.current = null;
    }

    // Create new Choices instance with complete classNames
    const choices = new Choices(selectRef.current, {
      searchEnabled: searchEnabled,
      shouldSort: false,
      placeholderValue: placeholder,
      placeholder: true,
      itemSelectText: '',
      noResultsText: 'No results found',
      noChoicesText: 'No options available',
      removeItemButton: clearable,
      allowHTML: false,
      classNames: {
        containerOuter: 'choices glass-select-container',
        containerInner: 'choices__inner glass-select-inner',
        input: 'choices__input glass-select-input',
        inputCloned: 'choices__input--cloned',
        list: 'choices__list glass-select-list',
        listItems: 'choices__list--multiple',
        listSingle: 'choices__list--single',
        listDropdown: 'choices__list--dropdown glass-select-dropdown',
        item: 'choices__item glass-select-item',
        itemSelectable: 'choices__item--selectable',
        itemDisabled: 'choices__item--disabled',
        itemChoice: 'choices__item--choice',
        placeholder: 'choices__placeholder',
        group: 'choices__group',
        groupHeading: 'choices__heading',
        button: 'choices__button',
        activeState: 'is-active',
        focusState: 'is-focused',
        openState: 'is-open',
        disabledState: 'is-disabled',
        highlightedState: 'is-highlighted',
        selectedState: 'is-selected',
        flippedState: 'is-flipped',
        loadingState: 'is-loading',
        noResults: 'has-no-results',
        noChoices: 'has-no-choices',
        // ✅ Add missing required properties
        description: 'choices__description',
        invalidState: 'is-invalid',
        notice: 'choices__notice',
        addChoice: 'choices__add-choice',
        container: 'choices__container',
        listContainer: 'choices__list-container',
        listDropdownHidden: 'choices__list--dropdown is-hidden',
        inputHidden: 'choices__input--hidden',
        inputClonedHidden: 'choices__input--cloned is-hidden',
        itemHighlighted: 'choices__item--highlighted',
        buttonOff: 'choices__button--off',
        buttonIcon: 'choices__button--icon',
      },
    });

    choicesInstance.current = choices;
    setIsReady(true);

    // Set initial value
    if (value) {
      choices.setChoiceByValue(value);
    }

    // Listen for changes
    selectRef.current.addEventListener('change', (e) => {
      const target = e.target as HTMLSelectElement;
      if (onChange) {
        onChange(target.value);
      }
    });

    return () => {
      if (choicesInstance.current) {
        choicesInstance.current.destroy();
        choicesInstance.current = null;
      }
    };
  }, [options, placeholder, searchEnabled, clearable, disabled]);

  // Update value when prop changes
  useEffect(() => {
    if (!choicesInstance.current || !isReady) return;
    if (value !== undefined) {
      choicesInstance.current.setChoiceByValue(value || '');
    }
  }, [value, isReady]);

  // Update disabled state
  useEffect(() => {
    if (!choicesInstance.current || !isReady) return;
    if (disabled) {
      choicesInstance.current.disable();
    } else {
      choicesInstance.current.enable();
    }
  }, [disabled, isReady]);

  return (
    <div className={cn('w-full', className)}>
      <select
        ref={selectRef}
        className="hidden"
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