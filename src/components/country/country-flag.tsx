import React from 'react';
''

interface CountryFlagProps {
  className?: string;
  children?: React.ReactNode;\n  countryCode: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const CountryFlag: React.FC<CountryFlagProps> = ({ 
  className = '', 
  children,
  ...props 
}) => {
  return (
    <div className={`${className}`} {...props}>
      
  const sizeMap = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-2xl',
    xl: 'text-4xl'
  };

  return (
    <span className={`${sizeMap[size || 'md']}`}>
      🇳🇬
    </span>
  );
      {children}
    </div>
  );
};

export default CountryFlag;
