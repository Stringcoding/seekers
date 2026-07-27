'use client';

import { useState } from 'react';
import {
  X,
  Check,
  Copy,
  Share2,
  Link as LinkIcon,
  Mail,
  MessageSquare,
  Send,
  CheckCircle,
  AlertCircle,
  Loader2,
  Sparkles,
  Shield,
  Users,
  Award,
  Rocket,
  ArrowRight,
  Zap,
  Heart,
  Star,
  TrendingUp,
  Clock,
  Calendar,
  Briefcase,
  Building2,
  Globe,
  MapPin,
  DollarSign,
  User,
  Phone,
  ThumbsUp,
  Info,
  ExternalLink,
  QrCode
} from 'lucide-react';
import { FaTwitter, FaFacebook, FaGithub, FaLinkedin } from "react-icons/fa";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';

// Types
export interface ShareJobModalProps {
  jobId: string;
  jobTitle: string;
  jobSlug: string;
  companyName: string;
  className?: string;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onShare?: (platform: string) => void;
  variant?: 'default' | 'compact' | 'premium';
}

// Share platforms with custom brand styling
const SHARE_PLATFORMS = [
  {
    id: 'linkedin',
    name: 'LinkedIn',
    icon: <FaLinkedin className="h-5 w-5" />,
    color: 'bg-[#0A66C2]/10 hover:bg-[#0A66C2]/20 text-[#0A66C2] border border-[#0A66C2]/20',
    btnColor: 'bg-[#0A66C2] hover:bg-[#0A66C2]/90 text-white',
    shareUrl: (url: string, title: string) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  },
  {
    id: 'twitter',
    name: 'Twitter/X',
    icon: <FaTwitter className="h-5 w-5" />,
    color: 'bg-zinc-500/10 hover:bg-zinc-500/20 text-foreground border border-white/10',
    btnColor: 'bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-900 hover:opacity-90',
    shareUrl: (url: string, title: string) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(`Check out this job: ${title}`)}&url=${encodeURIComponent(url)}`,
  },
  {
    id: 'facebook',
    name: 'Facebook',
    icon: <FaFacebook className="h-5 w-5" />,
    color: 'bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] border border-[#1877F2]/20',
    btnColor: 'bg-[#1877F2] hover:bg-[#1877F2]/90 text-white',
    shareUrl: (url: string, title: string) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    icon: <MessageSquare className="h-5 w-5" />,
    color: 'bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#25D366] border border-[#25D366]/20',
    btnColor: 'bg-[#25D366] hover:bg-[#25D366]/90 text-white',
    shareUrl: (url: string, title: string) =>
      `https://wa.me/?text=${encodeURIComponent(`${title} - ${url}`)}`,
  },
  {
    id: 'telegram',
    name: 'Telegram',
    icon: <Send className="h-5 w-5" />,
    color: 'bg-[#0088CC]/10 hover:bg-[#0088CC]/20 text-[#0088CC] border border-[#0088CC]/20',
    btnColor: 'bg-[#0088CC] hover:bg-[#0088CC]/90 text-white',
    shareUrl: (url: string, title: string) =>
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
  },
  {
    id: 'email',
    name: 'Email',
    icon: <Mail className="h-5 w-5" />,
    color: 'bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20',
    btnColor: 'bg-primary hover:bg-primary/90 text-primary-foreground',
    shareUrl: (url: string, title: string) =>
      `mailto:?subject=${encodeURIComponent(`Job Opportunity: ${title}`)}&body=${encodeURIComponent(`Check out this job: ${title}\n\n${url}`)}`,
  },
];

export const ShareJobModal = ({
  jobId,
  jobTitle,
  jobSlug,
  companyName,
  className,
  trigger,
  open: controlledOpen,
  onOpenChange,
  onShare,
  variant = 'default',
}: ShareJobModalProps) => {
  // ✅ FIXED: Use individual toast methods
  const { addSuccess, addError } = useToast();
  const [isOpen, setIsOpen] = useState(controlledOpen || false);
  const [isCopied, setIsCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const jobUrl = typeof window !== 'undefined' ? `${window.location.origin}/jobs/${jobSlug}` : '';

  // Handle controlled open state
  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (onOpenChange) {
      onOpenChange(open);
    }
    if (!open) {
      setIsCopied(false);
    }
  };

  // Handle copy link
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(jobUrl);
      setIsCopied(true);
      addSuccess('Link copied to clipboard!');
      onShare?.('copy');
      setTimeout(() => setIsCopied(false), 3000);
    } catch (error) {
      addError('Failed to copy link');
    }
  };

  // Handle share via platform
  const handleShare = (platform: typeof SHARE_PLATFORMS[0]) => {
    setIsLoading(true);
    const shareUrl = platform.shareUrl(jobUrl, jobTitle);

    if (platform.id === 'email') {
      window.location.href = shareUrl;
    } else {
      window.open(shareUrl, '_blank', 'width=600,height=500');
    }

    onShare?.(platform.id);
    setTimeout(() => setIsLoading(false), 500);
  };

  // Handle native share
  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${jobTitle} at ${companyName}`,
          text: `Check out this job: ${jobTitle} at ${companyName}`,
          url: jobUrl,
        });
        onShare?.('native');
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          addError('Failed to share');
        }
      }
    } else {
      handleCopyLink();
    }
  };

  // Compact variant
  if (variant === 'compact') {
    return (
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        <DialogContent className={cn(
          'max-w-sm overflow-hidden rounded-3xl border border-white/20 dark:border-white/10',
          'bg-white/85 dark:bg-zinc-950/85 backdrop-blur-2xl shadow-2xl shadow-primary/10',
          className
        )}>
          <DialogHeader className="p-6 pb-2">
            <DialogTitle className="text-xl font-bold tracking-tight">Share Job</DialogTitle>
            <DialogDescription className="text-muted-foreground/90">
              Share this opportunity with your network
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-2 space-y-4">
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-primary/5 border border-primary/20 backdrop-blur-sm">
              <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20">
                <Briefcase className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{jobTitle}</p>
                <p className="text-xs text-muted-foreground truncate">{companyName}</p>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {SHARE_PLATFORMS.slice(0, 4).map((platform) => (
                <button
                  key={platform.id}
                  onClick={() => handleShare(platform)}
                  className={cn(
                    'flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all hover:scale-105 shadow-sm',
                    platform.color
                  )}
                >
                  {platform.icon}
                  <span className="text-[10px] font-medium">{platform.name}</span>
                </button>
              ))}
            </div>
            <Button
              onClick={handleCopyLink}
              variant="outline"
              className="w-full gap-2 rounded-xl py-5 border-white/10 hover:bg-background/80"
            >
              {isCopied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-500" />
                  Link Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Share Link
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Premium glassmorphism variant
  if (variant === 'premium') {
    return (
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        <DialogContent className={cn(
          'max-w-lg overflow-hidden rounded-3xl border border-white/20 dark:border-white/10 p-0',
          'bg-white/85 dark:bg-zinc-950/85 backdrop-blur-2xl shadow-2xl shadow-primary/15',
          className
        )}>
          {/* Header with glass gradient */}
          <div className="relative p-6 pb-5 bg-gradient-to-br from-primary/15 via-purple-500/10 to-transparent border-b border-white/10 dark:border-white/5">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
                <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                Share This Opportunity
              </DialogTitle>
              <DialogDescription className="text-muted-foreground/90 mt-1">
                Help talented professionals discover this role at {companyName}.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="p-6 space-y-5">
            <div className="p-4 rounded-2xl border border-white/10 bg-primary/5 backdrop-blur-sm flex items-center gap-3.5">
              <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
                <Briefcase className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground truncate">{jobTitle}</p>
                <p className="text-sm text-muted-foreground truncate">{companyName}</p>
              </div>
              <Badge variant="secondary" className="gap-1 rounded-xl bg-primary/10 text-primary border-primary/20 px-3 py-1">
                <Sparkles className="h-3 w-3" />
                Featured
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {SHARE_PLATFORMS.map((platform) => (
                <button
                  key={platform.id}
                  onClick={() => handleShare(platform)}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-2xl transition-all hover:scale-[1.02] shadow-sm',
                    platform.color
                  )}
                >
                  <div className="p-2 rounded-xl bg-background/50 backdrop-blur-sm">
                    {platform.icon}
                  </div>
                  <span className="text-sm font-semibold">{platform.name}</span>
                </button>
              ))}
            </div>

            {typeof navigator !== 'undefined' && 'share' in navigator && (
              <Button
                onClick={handleNativeShare}
                className="w-full gap-2 rounded-xl py-6 font-semibold shadow-lg shadow-primary/20"
                variant="default"
              >
                <Share2 className="h-4 w-4" />
                Share via Device Menu
              </Button>
            )}

            <div className="flex gap-2 relative">
              <Input
                value={jobUrl}
                readOnly
                className="pr-24 rounded-xl bg-background/50 backdrop-blur-sm border-white/15 h-12"
              />
              <Button
                onClick={handleCopyLink}
                className="absolute right-1.5 top-1.5 bottom-1.5 rounded-lg gap-1.5 px-4 shadow-md"
                size="sm"
              >
                {isCopied ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy Link
                  </>
                )}
              </Button>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground pt-1">
              <Shield className="h-3.5 w-3.5 text-primary" />
              <span>Secure referral tracking enabled</span>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Default variant glassmorphism modal
  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className={cn(
        'max-w-md overflow-hidden rounded-3xl border border-white/20 dark:border-white/10 p-0',
        'bg-white/85 dark:bg-zinc-950/85 backdrop-blur-2xl shadow-2xl shadow-primary/15',
        className
      )}>
        <div className="p-6 pb-4 border-b border-white/10 bg-gradient-to-br from-primary/10 via-transparent to-transparent">
          <DialogTitle className="text-xl font-bold tracking-tight">Share Job Opportunity</DialogTitle>
          <DialogDescription className="text-muted-foreground/90 mt-0.5">
            Spread the word and share this role with your network.
          </DialogDescription>
        </div>

        <div className="p-6 space-y-5">
          {/* Job Info Card */}
          <div className="p-3.5 rounded-2xl bg-primary/5 border border-primary/20 backdrop-blur-sm flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20">
              <Briefcase className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{jobTitle}</p>
              <p className="text-xs text-muted-foreground truncate">{companyName}</p>
            </div>
          </div>

          {/* Share Platforms Grid */}
          <div className="grid grid-cols-3 gap-2.5">
            {SHARE_PLATFORMS.map((platform) => (
              <button
                key={platform.id}
                onClick={() => handleShare(platform)}
                className={cn(
                  'flex flex-col items-center gap-2 p-3.5 rounded-2xl transition-all hover:scale-105 shadow-sm',
                  platform.color
                )}
              >
                {platform.icon}
                <span className="text-xs font-semibold">{platform.name}</span>
              </button>
            ))}
          </div>

          {/* Native Share */}
          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <Button
              onClick={handleNativeShare}
              className="w-full gap-2 rounded-xl py-5 border-white/10 hover:bg-background/80"
              variant="outline"
            >
              <Share2 className="h-4 w-4" />
              Open Device Share Menu
            </Button>
          )}

          {/* Copy Link Input */}
          <div className="relative">
            <Input
              value={jobUrl}
              readOnly
              className="pr-24 rounded-xl bg-background/50 backdrop-blur-sm border-white/15 h-12"
            />
            <Button
              onClick={handleCopyLink}
              className="absolute right-1.5 top-1.5 bottom-1.5 rounded-lg gap-1.5 px-4 shadow-md"
              size="sm"
            >
              {isCopied ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy
                </>
              )}
            </Button>
          </div>

          {/* Mobile QR Helper */}
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground pt-1">
            <QrCode className="h-4 w-4 text-primary" />
            <span>Scan or copy link to share instantly</span>
          </div>
        </div>

        <DialogFooter className="p-6 pt-2 border-t border-white/10 bg-muted/20">
          <Button variant="ghost" onClick={() => handleOpenChange(false)} className="w-full rounded-xl py-5">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ShareJobModal;