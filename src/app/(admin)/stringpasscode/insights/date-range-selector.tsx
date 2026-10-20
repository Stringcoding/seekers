// src/app/(admin)/admin/insights/date-range-selector.tsx
'use client';

import { useRouter, usePathname } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function DateRangeSelector({ currentDays }: { currentDays: number }) {
  const router = useRouter();
  const pathname = usePathname();

  const handleChange = (value: string) => {
    router.push(`${pathname}?days=${value}`);
  };

  return (
    <Select value={currentDays.toString()} onValueChange={handleChange}>
      <SelectTrigger className="w-[180px] rounded-xl bg-background/50 border-border/40 font-semibold">
        <SelectValue placeholder="Select range" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="7">Last 7 days</SelectItem>
        <SelectItem value="30">Last 30 days</SelectItem>
        <SelectItem value="90">Last 90 days</SelectItem>
        <SelectItem value="365">Last 1 year</SelectItem>
      </SelectContent>
    </Select>
  );
}
