import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface JobSectionHeaderProps {
  className?: string;
  children?: React.ReactNode;
  title: string;
  subtitle?: string;
  count?: number;
  viewAllLink?: string;
}

export const JobSectionHeader: React.FC<JobSectionHeaderProps> = ({
  className = '',
  children,
  title,
  subtitle,
  count,
  viewAllLink,
  ...props
}) => {
  return (
    <div
      className={`mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between ${className}`}
      {...props}
    >
      <div>
        <h2 className="text-xl font-black tracking-tight lg:text-2xl">
          {title}
          {count !== undefined && count > 0 && (
            <span className="ml-2 rounded-lg bg-primary/10 px-2 py-0.5 text-sm font-black text-primary">
              {count}
            </span>
          )}
        </h2>
        {subtitle && (
          <p className="text-xs font-medium text-muted-foreground sm:text-sm">
            {subtitle}
          </p>
        )}
      </div>
      {viewAllLink && (
        <Link
          href={viewAllLink}
          className="group inline-flex shrink-0 items-center gap-1 text-xs font-bold text-primary hover:underline sm:text-sm"
        >
          View all
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
      {children}
    </div>
  );
};

export default JobSectionHeader;