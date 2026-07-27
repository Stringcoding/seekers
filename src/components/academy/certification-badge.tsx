'use client';

import { useState } from 'react';
import {
  Award,
  CheckCircle,
  Sparkles,
  Crown,
  Medal,
  Trophy,
  Star,
  Shield,
  Zap,
  Rocket,
  ArrowRight,
  Download,
  Share2,
  Copy,
  Check,
  X,
  Loader2,
  Eye,
  ExternalLink,
  Printer,
  Mail,
  Link as LinkIcon,
  Calendar,
  Clock,
  Users,
  Building2,
  Briefcase,
  GraduationCap,
  BookOpen,
  FileText,
  User,
  MapPin,
  Globe,
  Hash
} from 'lucide-react';
import { FaTwitter, FaFacebook, FaGithub, FaLinkedin } from "react-icons/fa";
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';
import { useToast } from '@/providers/toast-provider';


// =============================================
// TYPES
// =============================================

export interface CertificationData {
  id: string;
  courseId: string;
  courseTitle: string;
  courseSlug: string;
  studentName: string;
  studentEmail: string;
  certificateNumber: string;
  issueDate: string;
  expiryDate?: string;
  grade?: string;
  score?: number;
  totalScore?: number;
  skills?: string[];
  hoursCompleted?: number;
  isVerified: boolean;
  organizationName: string;
  organizationLogo?: string;
  instructorName?: string;
  instructorTitle?: string;
  [key: string]: any;
}

export interface CertificationBadgeProps {
  certification: CertificationData;
  className?: string;
  variant?: 'default' | 'compact' | 'minimal' | 'premium';
  showActions?: boolean;
  showDetails?: boolean;
  onDownload?: (certificationId: string) => void;
  onShare?: (certificationId: string) => void;
  onVerify?: (certificationId: string) => void;
  onLinkedIn?: (certificationId: string) => void;
  loading?: boolean;
  [key: string]: any;
}

export interface CertificationBadgeGroupProps {
  certifications: CertificationData[];
  className?: string;
  variant?: CertificationBadgeProps['variant'];
  maxDisplay?: number;
  onDownload?: (id: string) => void;
  onShare?: (id: string) => void;
  onVerify?: (id: string) => void;
  onLinkedIn?: (id: string) => void;
}

// =============================================
// COMPONENT
// =============================================

export const CertificationBadge = ({
  certification,
  className,
  variant = 'default',
  showActions = true,
  showDetails = true,
  onDownload,
  onShare,
  onVerify,
  onLinkedIn,
  loading = false,
}: CertificationBadgeProps) => {
  // Fixed: Changed to Option 2 for consistency
  const { addSuccess, addError } = useToast(); // Option 2: Direct method destructuring
  const [isCopied, setIsCopied] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Handle copy link
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/certificates/${certification.id}`);
      setIsCopied(true);
      // Fixed: Using Option 2
      addSuccess('Link copied to clipboard');
      setTimeout(() => setIsCopied(false), 3000);
    } catch {
      // Fixed: Using Option 2
      addError('Failed to copy link');
    }
  };

  // Handle share
  const handleShare = async () => {
    setIsSharing(true);
    onShare?.(certification.id);

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Certification: ${certification.courseTitle}`,
          text: `I earned a certification in ${certification.courseTitle} from ${certification.organizationName}!`,
          url: `${window.location.origin}/certificates/${certification.id}`,
        });
      } catch {
        // User cancelled share dialog
      }
    } else {
      handleCopyLink();
    }
    setIsSharing(false);
  };

  // Handle download
  const handleDownload = () => {
    setIsDownloading(true);
    onDownload?.(certification.id);
    setTimeout(() => {
      setIsDownloading(false);
      // Fixed: Using Option 2
      addSuccess('Certificate downloaded successfully!');
    }, 1500);
  };

  // Handle LinkedIn share
  const handleLinkedInShare = () => {
    onLinkedIn?.(certification.id);
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
        `${window.location.origin}/certificates/${certification.id}`
      )}`,
      '_blank'
    );
  };

  // Loading state
  if (loading) {
    return (
      <div className={cn('p-6 md:p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl space-y-4', className)}>
        <Skeleton className="h-20 w-20 rounded-2xl mx-auto bg-white/10" />
        <Skeleton className="h-6 w-48 mx-auto bg-white/10 rounded-lg" />
        <Skeleton className="h-4 w-32 mx-auto bg-white/10 rounded-lg" />
        <Skeleton className="h-24 w-full bg-white/10 rounded-2xl" />
        <div className="flex gap-3 justify-center pt-2">
          <Skeleton className="h-10 w-28 bg-white/10 rounded-xl" />
          <Skeleton className="h-10 w-28 bg-white/10 rounded-xl" />
        </div>
      </div>
    );
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <div className={cn(
        'flex items-center gap-3.5 p-4 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10',
        'hover:bg-white/10 hover:border-primary/40 transition-all duration-300 group shadow-lg',
        className
      )}>
        <div className="p-3 rounded-xl bg-primary/20 border border-primary/30 text-primary">
          <Award className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-foreground text-sm truncate">{certification.courseTitle}</span>
            {certification.isVerified && (
              <CheckCircle className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Issued {new Date(certification.issueDate).toLocaleDateString()}
          </p>
        </div>
        {showActions && (
          <button
            onClick={handleShare}
            className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-primary/20 hover:border-primary/30 transition-colors text-muted-foreground hover:text-primary"
            aria-label="Share certificate"
          >
            <Share2 className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  }

  // Compact variant
  if (variant === 'compact') {
    return (
      <div className={cn(
        'p-5 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl relative overflow-hidden transition-all duration-300 hover:border-primary/40',
        className
      )}>
        <div className="flex items-start gap-4">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/30 text-amber-300 shadow-inner">
            <Award className="h-7 w-7" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-bold text-foreground text-base truncate">{certification.courseTitle}</h4>
              {certification.isVerified && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle className="h-2.5 w-2.5" />
                  Verified
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground font-medium mt-0.5">
              {certification.organizationName}
            </p>
            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-2 font-mono">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3 text-primary/70" />
                {new Date(certification.issueDate).toLocaleDateString()}
              </span>
              {certification.certificateNumber && (
                <span className="flex items-center gap-1">
                  <Hash className="h-3 w-3 text-primary/70" />
                  {certification.certificateNumber}
                </span>
              )}
            </div>
          </div>
        </div>
        {showActions && (
          <div className="flex items-center gap-3 mt-4 pt-4 border-t border-white/10">
            <Button
              size="sm"
              variant="outline"
              className="flex-1 gap-1.5 rounded-xl bg-white/5 border-white/20 hover:bg-white/10 text-foreground font-medium h-10"
              onClick={handleDownload}
              disabled={isDownloading}
            >
              {isDownloading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
              Download
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1 gap-1.5 rounded-xl bg-white/5 border-white/20 hover:bg-white/10 text-foreground font-medium h-10"
              onClick={handleShare}
            >
              <Share2 className="h-3.5 w-3.5" />
              Share
            </Button>
          </div>
        )}
      </div>
    );
  }

  // Premium variant
  if (variant === 'premium') {
    return (
      <div className={cn(
        'p-8 md:p-10 rounded-3xl bg-gradient-to-br from-primary/15 via-purple-600/10 to-white/5 backdrop-blur-2xl border border-primary/30 text-center relative overflow-hidden shadow-2xl',
        className
      )}>
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/20 rounded-full blur-3xl pointer-events-none -mr-10 -mt-10" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl pointer-events-none -ml-10 -mb-10" />

        <div className="relative z-10">
          <div className="inline-flex p-4 rounded-3xl bg-gradient-to-br from-amber-500/25 to-orange-500/10 border border-amber-500/30 mb-5 shadow-lg shadow-amber-500/10 text-amber-300">
            <Trophy className="h-10 w-10" />
          </div>
          <h3 className="text-2xl md:text-3xl font-bold font-heading text-foreground">{certification.courseTitle}</h3>
          <p className="text-muted-foreground font-medium mt-1">{certification.organizationName}</p>

          <div className="flex items-center justify-center gap-3 mt-4 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-bold border border-primary/30 flex items-center gap-1.5 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Certified Elite
            </span>
            {certification.isVerified && (
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30 flex items-center gap-1.5 shadow-sm">
                <CheckCircle className="h-3.5 w-3.5" />
                Verified & Secure
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md shadow-inner">
            <div className="text-center">
              <div className="font-bold text-foreground text-sm">{certification.studentName}</div>
              <div className="text-xs text-muted-foreground mt-0.5">Recipient</div>
            </div>
            <div className="text-center sm:border-x sm:border-white/10">
              <div className="font-bold text-foreground text-sm">
                {new Date(certification.issueDate).toLocaleDateString()}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">Issue Date</div>
            </div>
            {certification.certificateNumber && (
              <div className="text-center">
                <div className="font-bold text-foreground font-mono text-xs truncate">
                  {certification.certificateNumber}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">Credential ID</div>
              </div>
            )}
          </div>

          {showActions && (
            <div className="flex flex-wrap items-center justify-center gap-3 mt-8 pt-6 border-t border-white/10">
              <Button
                onClick={handleDownload}
                disabled={isDownloading}
                className="rounded-2xl gap-2 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-semibold shadow-lg shadow-primary/25 h-11 px-6"
              >
                {isDownloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                Download Certificate
              </Button>
              <Button
                variant="outline"
                className="rounded-2xl gap-2 bg-white/5 border-white/20 hover:bg-white/10 text-foreground font-semibold h-11 px-6"
                onClick={handleShare}
              >
                <Share2 className="h-4 w-4" />
                Share
              </Button>
              <Button
                variant="outline"
                className="rounded-2xl gap-2 bg-white/5 border-white/20 hover:bg-white/10 text-foreground font-semibold h-11 px-6"
                onClick={handleLinkedInShare}
              >
                <FaLinkedin className="h-4 w-4 text-blue-400" />
                Add to LinkedIn
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Default variant
  return (
    <div className={cn('p-6 md:p-8 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl relative overflow-hidden', className)}>
      {/* Background glow accent */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      <div className="flex flex-col md:flex-row gap-6 relative z-10">
        {/* Icon */}
        <div className="flex-shrink-0 flex items-center justify-center md:items-start">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/25 to-orange-500/10 border border-amber-500/30 text-amber-300 shadow-inner">
            <Award className="h-12 w-12" />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-xl md:text-2xl font-bold font-heading text-foreground">{certification.courseTitle}</h3>
                {certification.isVerified && (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" />
                    Verified
                  </span>
                )}
              </div>
              <p className="text-muted-foreground font-medium text-sm mt-0.5">{certification.organizationName}</p>
            </div>
            {certification.grade && (
              <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30 flex items-center gap-1.5 shadow-sm">
                <Star className="h-3.5 w-3.5 fill-amber-300" />
                Grade: {certification.grade}
              </span>
            )}
          </div>

          {/* Details */}
          {showDetails && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 p-4 rounded-2xl bg-white/5 border border-white/10 text-sm shadow-inner backdrop-blur-md">
              <div>
                <span className="text-xs text-muted-foreground block font-medium">Recipient</span>
                <p className="font-bold text-foreground truncate mt-0.5">{certification.studentName}</p>
              </div>
              <div>
                <span className="text-xs text-muted-foreground block font-medium">Issue Date</span>
                <p className="font-bold text-foreground mt-0.5">
                  {new Date(certification.issueDate).toLocaleDateString()}
                </p>
              </div>
              {certification.certificateNumber && (
                <div>
                  <span className="text-xs text-muted-foreground block font-medium">Certificate ID</span>
                  <p className="font-bold text-foreground font-mono text-xs truncate mt-0.5">
                    {certification.certificateNumber}
                  </p>
                </div>
              )}
              {certification.hoursCompleted && (
                <div>
                  <span className="text-xs text-muted-foreground block font-medium">Duration</span>
                  <p className="font-bold text-foreground mt-0.5">{certification.hoursCompleted} hours</p>
                </div>
              )}
            </div>
          )}

          {/* Skills */}
          {certification.skills && certification.skills.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {certification.skills.map((skill) => (
                <span key={skill} className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-muted-foreground">
                  {skill}
                </span>
              ))}
            </div>
          )}

          {/* Actions */}
          {showActions && (
            <div className="flex flex-wrap items-center gap-3 mt-6 pt-5 border-t border-white/10">
              <Button
                onClick={handleDownload}
                disabled={isDownloading}
                className="rounded-xl gap-1.5 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-semibold shadow-lg shadow-primary/25 h-10 px-5"
              >
                {isDownloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                Download
              </Button>
              <Button
                variant="outline"
                className="rounded-xl gap-1.5 bg-white/5 border-white/20 hover:bg-white/10 text-foreground font-medium h-10 px-4"
                onClick={handleShare}
              >
                <Share2 className="h-4 w-4" />
                Share
              </Button>
              <Button
                variant="outline"
                className="rounded-xl gap-1.5 bg-white/5 border-white/20 hover:bg-white/10 text-foreground font-medium h-10 px-4"
                onClick={handleLinkedInShare}
              >
                <FaLinkedin className="h-4 w-4 text-blue-400" />
                LinkedIn
              </Button>
              <Button
                variant="ghost"
                className="rounded-xl gap-1.5 hover:bg-white/10 text-muted-foreground hover:text-foreground h-10 px-3"
                onClick={handleCopyLink}
                title="Copy Link"
              >
                {isCopied ? (
                  <Check className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
              {certification.isVerified && (
                <Button
                  variant="ghost"
                  className="rounded-xl gap-1.5 hover:bg-white/10 text-muted-foreground hover:text-foreground h-10 px-3 ml-auto"
                  onClick={() => onVerify?.(certification.id)}
                >
                  <Shield className="h-4 w-4 text-primary" />
                  Verify Authenticity
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// =============================================
// 2. CERTIFICATION BADGE GROUP
// =============================================

export const CertificationBadgeGroup = ({
  certifications,
  className,
  variant = 'default',
  maxDisplay = 3,
  onDownload,
  onShare,
  onVerify,
  onLinkedIn,
}: CertificationBadgeGroupProps) => {
  const [showAll, setShowAll] = useState(false);
  const displayCerts = showAll ? certifications : certifications.slice(0, maxDisplay);
  const remaining = certifications.length - maxDisplay;

  return (
    <div className={cn('space-y-4', className)}>
      {displayCerts.map((cert) => (
        <CertificationBadge
          key={cert.id}
          certification={cert}
          variant={variant}
          onDownload={onDownload}
          onShare={onShare}
          onVerify={onVerify}
          onLinkedIn={onLinkedIn}
        />
      ))}

      {certifications.length > maxDisplay && !showAll && (
        <Button
          variant="outline"
          className="w-full rounded-2xl gap-2 bg-white/5 border-white/20 hover:bg-white/10 text-foreground font-semibold h-12 shadow-lg backdrop-blur-xl"
          onClick={() => setShowAll(true)}
        >
          Show {remaining} More Certificates
          <ArrowRight className="h-4 w-4" />
        </Button>
      )}

      {showAll && certifications.length > maxDisplay && (
        <Button
          variant="ghost"
          className="w-full rounded-2xl gap-2 hover:bg-white/10 text-muted-foreground hover:text-foreground font-semibold h-12"
          onClick={() => setShowAll(false)}
        >
          Show Less
          <ArrowRight className="h-4 w-4 rotate-180" />
        </Button>
      )}
    </div>
  );
};

// =============================================
// 3. EXPORTS
// =============================================

export default CertificationBadge;