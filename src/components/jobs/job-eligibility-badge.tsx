import React from 'react';
import { Badge } from '@/components/ui/badge';

interface JobEligibilityBadgeProps {
  className?: string;
  children?: React.ReactNode;\n  countries: string[];
  isWorldwide: boolean;
  maxDisplay?: number;
}

export const JobEligibilityBadge: React.FC<JobEligibilityBadgeProps> = ({ 
  className = '', 
  children,
  ...props 
}) => {
  return (
    <div className={`${className}`} {...props}>
      
  const displayCountries = countries.slice(0, maxDisplay || 3);
  const remaining = countries.length - displayCountries.length;

  if (isWorldwide) {
    return (
      <Badge className="bg-blue-500/10 text-blue-700 border-blue-500/20">
        🌍 Worldwide
      </Badge>
    );
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {displayCountries.map((country) => (
        <Badge key={country} className="bg-green-500/10 text-green-700 border-green-500/20">
          🇳🇬 {country}
        </Badge>
      ))}
      {remaining > 0 && (
        <Badge className="bg-muted text-muted-foreground border-border/50">
          +{remaining} more
        </Badge>
      )}
    </div>
  );
      {children}
    </div>
  );
};

export default JobEligibilityBadge;
