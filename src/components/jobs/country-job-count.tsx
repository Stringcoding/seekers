import React from 'react';

interface CountryJobCountProps {
  className?: string;
  children?: React.ReactNode;
  countryCode: string;
  countryFlag?: string;
  count: number;
  label?: string;
}

export const CountryJobCount: React.FC<CountryJobCountProps> = ({
  className = '',
  children,
  countryCode,
  countryFlag = '🌍',
  count,
  label = 'jobs available',
  ...props
}) => {
  return (
    <div className={`flex items-center gap-2 ${className}`} {...props}>
      <span className="text-base">{countryFlag}</span>
      <span className="text-sm font-bold">{count.toLocaleString()}</span>
      <span className="text-sm text-muted-foreground">{label}</span>
      {children}
    </div>
  );
};

export default CountryJobCount;