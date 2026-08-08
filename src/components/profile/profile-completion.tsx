// components/profile/profile-completion.tsx

'use client';

import { Link } from 'next/link';
import { Target, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils/cn';
import { useProfile } from '@/lib/hooks/use-profile';

interface ProfileCompletionProps {
  showUpdateButton?: boolean;
  className?: string;
}

export function ProfileCompletion({ showUpdateButton = true, className }: ProfileCompletionProps) {
  const { stats, profile } = useProfile();
  const completion = stats?.profile_completion || 0;

  const getMessage = () => {
    if (completion < 30) return '📝 Start building your profile';
    if (completion < 50) return '📝 Complete your profile';
    if (completion < 80) return '💪 Almost there!';
    return '🎉 Great profile!';
  };

  return (
    <Card className={cn(
      'p-4 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border-primary/20',
      className
    )}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <Target className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">Profile Completion</p>
            <p className="text-xs text-muted-foreground">{completion}% complete</p>
          </div>
        </div>

        <div className="flex-1 min-w-[100px]">
          <Progress value={completion} className="h-2" />
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs sm:text-sm font-semibold text-primary whitespace-nowrap">
            {getMessage()}
          </span>

          {showUpdateButton && (
            <Link href="/dashboard/profile/edit">
              <Button size="sm" variant="outline" className="gap-2 h-9 text-xs">
                <Edit className="h-3.5 w-3.5" />
                <span>Update</span>
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}