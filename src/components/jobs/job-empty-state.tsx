import React from 'react';
import { Search, Globe, Bell } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface JobEmptyStateProps {
  className?: string;
  children?: React.ReactNode;
  countryCode: string;
  countryName: string;
  isWorldwide?: boolean;
}

export const JobEmptyState: React.FC<JobEmptyStateProps> = ({
  className = '',
  children,
  countryCode,
  countryName,
  isWorldwide = false,
  ...props
}) => {
  const countrySlug = countryName.toLowerCase().replace(/\s+/g, '-');

  return (
    <div
      className={`rounded-2xl border border-border/60 bg-card p-12 text-center ${className}`}
      {...props}
    >
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Search className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-black text-foreground">
        No jobs found for {countryName}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        {isWorldwide
          ? "We couldn't find any global AI opportunities right now."
          : `We couldn't find any AI jobs currently available in ${countryName}.`}
        Try browsing worldwide opportunities or check back later.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {!isWorldwide && (
          <Link href="/jobs/worldwide">
            <Button variant="outline" className="rounded-xl text-sm font-bold">
              <Globe className="mr-2 h-4 w-4" />
              Browse Worldwide
            </Button>
          </Link>
        )}
        <Link href={`/jobs/${isWorldwide ? '' : countrySlug}`}>
          <Button className="rounded-xl text-sm font-bold">
            <Bell className="mr-2 h-4 w-4" />
            Get Alerts
          </Button>
        </Link>
      </div>
      {children}
    </div>
  );
};

export default JobEmptyState;