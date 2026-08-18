'use client';

import React from 'react';

interface CountryFlagProps {
  className?: string;
  children?: React.ReactNode;
  countryCode: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const sizeMap: Record<NonNullable<CountryFlagProps['size']>, string> = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-2xl',
  xl: 'text-4xl',
};

const countryCodeToFlag = (countryCode: string): string => {
  const code = countryCode.trim().toUpperCase();

  if (!/^[A-Z]{2}$/.test(code)) {
    return '🌍';
  }

  return String.fromCodePoint(
    ...code.split('').map((char) => 127397 + char.charCodeAt(0))
  );
};

export const CountryFlag: React.FC<CountryFlagProps> = ({
  className = '',
  children,
  countryCode,
  size = 'md',
}) => {
  const flag = countryCodeToFlag(countryCode);

  return (
    <span
      className={`${sizeMap[size]} ${className}`}
      role="img"
      aria-label={`${countryCode.toUpperCase()} country flag`}
    >
      {flag}
      {children}
    </span>
  );
};

export default CountryFlag;