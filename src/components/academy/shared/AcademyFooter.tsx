'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  
  Mail,
  Send,
  Heart,
  Globe,
  BookOpen,
  Target,
  Award,
  Brain,
  GraduationCap,
  Users,
  Star,
  Clock,
  Calendar,
  FileText,
  List,
  LayoutGrid,
  Sparkles,
  Wand2,
  Crown,
  Trophy,
  Medal,
  Gem,
  Diamond,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Timer,
  MessageCircle,
  MessageSquare,
  Facebook,
  Instagram,
  Linkedin as LinkedinIcon,
  Twitter as TwitterIcon,
  Youtube as YoutubeIcon,
  Github as GithubIcon,
  Mail as MailIcon,
  Send as SendIcon,
  Heart as HeartIcon,
  Globe as GlobeIcon,
  BookOpen as BookOpenIcon,
  Target as TargetIcon,
  Award as AwardIcon,
  Brain as BrainIcon,
  GraduationCap as GraduationCapIcon,
  Users as UsersIcon,
  Star as StarIcon,
  Clock as ClockIcon,
  Calendar as CalendarIcon,
  FileText as FileTextIcon,
  List as ListIcon,
  LayoutGrid as LayoutGridIcon,
  Sparkles as SparklesIcon,
  Wand2 as Wand2Icon,
  Crown as CrownIcon,
  Trophy as TrophyIcon,
  Medal as MedalIcon,
  Gem as GemIcon,
  Diamond as DiamondIcon,
  ArrowUpRight as ArrowUpRightIcon,
  ArrowDownRight as ArrowDownRightIcon,
  Activity as ActivityIcon,
  Timer as TimerIcon,
  MessageCircle as MessageCircleIcon,
  MessageSquare as MessageSquareIcon,
  Facebook as FacebookIcon,
  Instagram as InstagramIcon,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Phone,
  MapPin,
  Clock as ClockIcon2,
  Calendar as CalendarIcon2,
  User,
  Settings,
  LogIn,
  UserPlus,
  Shield,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Info,
  HelpCircle,
  Search,
  Filter,
  X,
  Plus,
  Minus,
  ChevronLeft,
  ChevronRight as ChevronRightIcon
} from 'lucide-react';
import {FaGithub, FaYoutube,FaInstagram,FaFacebook,FaTwitter,FaLinkedin} from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';

// =============================================
// TYPES
// =============================================

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

interface FooterSection {
  title: string;
  links: FooterLink[];
}

interface SocialLink {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface AcademyFooterProps {
  className?: string;
  variant?: 'default' | 'compact' | 'minimal';
  showNewsletter?: boolean;
  showSocialLinks?: boolean;
  showLegalLinks?: boolean;
  showBackToTop?: boolean;
}

// =============================================
// FOOTER DATA
// =============================================

const FOOTER_SECTIONS: FooterSection[] = [
  {
    title: 'Learning',
    links: [
      { label: 'Courses', href: '/academy/courses' },
      { label: 'Assessments', href: '/academy/assessments' },
      { label: 'Practice', href: '/academy/practice' },
      { label: 'Certificates', href: '/academy/certificates' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Blog', href: '/blog' },
      { label: 'Guides', href: '/guides' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Support', href: '/support' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
      { label: 'Careers', href: '/careers' },
      { label: 'Partners', href: '/partners' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Cookie Policy', href: '/cookies' },
      { label: 'Refund Policy', href: '/refund' },
    ],
  },
];

const SOCIAL_LINKS: SocialLink[] = [
  {
    label: 'Twitter',
    href: 'https://twitter.com/aiseeker',
    icon: <FaTwitter className="h-4 w-4" />,
  },
  {
    label: 'LinkedIn',
    href: 'https://linkedin.com/company/aiseeker',
    icon: <FaLinkedin className="h-4 w-4" />,
  },
  {
    label: 'GitHub',
    href: 'https://github.com/aiseeker',
    icon: <FaGithub className="h-4 w-4" />,
  },
  {
    label: 'YouTube',
    href: 'https://youtube.com/@aiseeker',
    icon: <FaYoutube className="h-4 w-4" />,
  },
  {
    label: 'Instagram',
    href: 'https://instagram.com/aiseeker',
    icon: <FaInstagram className="h-4 w-4" />,
  },
  {
    label: 'Facebook',
    href: 'https://facebook.com/aiseeker',
    icon: <FaFacebook className="h-4 w-4" />,
  },
];

// =============================================
// MAIN COMPONENT
// =============================================

export function AcademyFooter({
  className,
  variant = 'default',
  showNewsletter = true,
  showSocialLinks = true,
  showLegalLinks = true,
  showBackToTop = true,
}: AcademyFooterProps) {
  const router = useRouter();
  const { addSuccess, addError } = useToast();
  const supabase = createClient();

  const [email, setEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [showBackToTopButton, setShowBackToTopButton] = useState(false);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [stats, setStats] = useState<{
    courses: number;
    students: number;
    assessments: number;
    certificates: number;
  } | null>(null);

  // Handle scroll for back to top
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTopButton(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [coursesRes, studentsRes, assessmentsRes, certificatesRes] = await Promise.all([
          supabase.from('academy_courses').select('*', { count: 'exact', head: true }),
          supabase.from('profiles').select('*', { count: 'exact', head: true }),
          supabase.from('academy_exams').select('*', { count: 'exact', head: true }),
          supabase.from('academy_credentials').select('*', { count: 'exact', head: true }),
        ]);

        setStats({
          courses: coursesRes.count || 0,
          students: studentsRes.count || 0,
          assessments: assessmentsRes.count || 0,
          certificates: certificatesRes.count || 0,
        });
      } catch (error) {
        console.error('Error fetching footer stats:', error);
      }
    };
    fetchStats();
  }, [supabase]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      addError('Please enter your email address');
      return;
    }

    setIsSubscribing(true);
    try {
      const { error } = await supabase
        .from('subscribers')
        .insert({ email, subscribed_at: new Date().toISOString() });

      if (error) {
        if (error.code === '23505') {
          addError('You are already subscribed!');
        } else {
          throw error;
        }
      } else {
        addSuccess('🎉 Successfully subscribed to our newsletter!');
        setEmail('');
      }
    } catch (error: any) {
      console.error('Error subscribing:', error);
      addError('Failed to subscribe. Please try again.');
    } finally {
      setIsSubscribing(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Variant styles
  const variantStyles = {
    default: {
      container: 'pt-16 pb-8',
      section: 'grid grid-cols-2 md:grid-cols-4 gap-8',
      stats: 'grid grid-cols-2 md:grid-cols-4 gap-4',
      newsletter: 'max-w-md',
    },
    compact: {
      container: 'pt-8 pb-4',
      section: 'grid grid-cols-2 md:grid-cols-4 gap-4',
      stats: 'grid grid-cols-2 md:grid-cols-4 gap-2',
      newsletter: 'max-w-sm',
    },
    minimal: {
      container: 'pt-4 pb-2',
      section: 'grid grid-cols-2 md:grid-cols-4 gap-2',
      stats: 'hidden',
      newsletter: 'hidden',
    },
  };

  const styles = variantStyles[variant] || variantStyles.default;

  return (
    <footer className={cn(
      "border-t border-border/40 bg-background/60 backdrop-blur-xl",
      styles.container,
      className
    )}>
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Stats */}
        {stats && variant !== 'minimal' && (
          <div className={cn("mb-8", styles.stats)}>
            <StatItem
              icon={<BookOpenIcon className="h-4 w-4 text-primary" />}
              label="Courses"
              value={stats.courses}
            />
            <StatItem
              icon={<UsersIcon className="h-4 w-4 text-primary" />}
              label="Students"
              value={stats.students}
            />
            <StatItem
              icon={<TargetIcon className="h-4 w-4 text-primary" />}
              label="Assessments"
              value={stats.assessments}
            />
            <StatItem
              icon={<AwardIcon className="h-4 w-4 text-primary" />}
              label="Certificates"
              value={stats.certificates}
            />
          </div>
        )}

        {/* Main Footer Content */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Brand */}
          <div className="lg:w-1/4 space-y-4">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary/20">
                AI
              </div>
              <span className="font-bold text-xl group-hover:text-primary transition-colors">
                AI Seeker
              </span>
              <Badge variant="outline" className="text-[10px] border-primary/30 text-primary bg-primary/5">
                Academy
              </Badge>
            </Link>

            <p className="text-sm text-muted-foreground max-w-sm">
              Master AI training, data annotation, and evaluation through structured courses,
              practice, and professional assessments.
            </p>

            {/* Social Links */}
            {showSocialLinks && (
              <div className="flex items-center gap-2 pt-2">
                {SOCIAL_LINKS.map((link) => (
                  <TooltipProvider key={link.label}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-9 w-9 rounded-lg border border-border/40 bg-background/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/30 hover:bg-primary/5 transition-all"
                        >
                          {link.icon}
                        </a>
                      </TooltipTrigger>
                      <TooltipContent>{link.label}</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ))}
              </div>
            )}
          </div>

          {/* Links Sections */}
          <div className={cn("flex-1", styles.section)}>
            {FOOTER_SECTIONS.map((section) => (
              <div key={section.title} className="space-y-3">
                <h4 className="font-semibold text-sm">{section.title}</h4>
                <ul className="space-y-2">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 group"
                      >
                        {link.external && (
                          <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        )}
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Newsletter */}
        {showNewsletter && variant !== 'minimal' && (
          <div className="mt-8 pt-8 border-t border-border/30">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h4 className="font-semibold text-sm">Subscribe to our newsletter</h4>
                <p className="text-sm text-muted-foreground">
                  Get the latest AI jobs, courses, and assessment updates.
                </p>
              </div>
              <form onSubmit={handleSubscribe} className={cn("flex w-full md:w-auto gap-2", styles.newsletter)}>
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 md:min-w-[200px] bg-background/50 border-border/40 rounded-xl"
                  required
                />
                <Button
                  type="submit"
                  disabled={isSubscribing}
                  className="gap-2 rounded-xl shadow-lg shadow-primary/20 flex-shrink-0"
                >
                  {isSubscribing ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                  ) : (
                    <>
                      <SendIcon className="h-4 w-4" />
                      Subscribe
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>
        )}

        {/* Legal & Copyright */}
        <div className="mt-8 pt-8 border-t border-border/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © {currentYear} AI Seeker Academy. All rights reserved.
            <span className="hidden sm:inline-block mx-2">•</span>
            <span className="block sm:inline-block text-xs">
              Made with <HeartIcon className="h-3 w-3 inline text-rose-500" /> for AI learners worldwide
            </span>
          </p>

          {showLegalLinks && (
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <Link href="/privacy" className="hover:text-primary transition-colors">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-primary transition-colors">
                Terms
              </Link>
              <Link href="/cookies" className="hover:text-primary transition-colors">
                Cookies
              </Link>
              <Link href="/contact" className="hover:text-primary transition-colors">
                Contact
              </Link>
            </div>
          )}
        </div>

        {/* Back to Top */}
        {showBackToTop && (
          <div className="flex justify-center mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={scrollToTop}
              className={cn(
                "gap-2 rounded-full transition-all duration-300",
                showBackToTopButton ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
              )}
            >
              <ChevronUp className="h-4 w-4" />
              Back to Top
            </Button>
          </div>
        )}
      </div>
    </footer>
  );
}

// =============================================
// STAT ITEM SUB-COMPONENT
// =============================================

interface StatItemProps {
  icon: React.ReactNode;
  label: string;
  value: number;
}

function StatItem({ icon, label, value }: StatItemProps) {
  const formattedValue = value >= 1000 
    ? `${(value / 1000).toFixed(1)}K+` 
    : value;

  return (
    <div className="flex items-center gap-3 p-3 bg-background/40 rounded-xl border border-border/30">
      <div className="h-8 w-8 rounded-lg bg-primary/5 flex items-center justify-center">
        {icon}
      </div>
      <div>
        <p className="text-lg font-bold">{formattedValue}</p>
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
      </div>
    </div>
  );
}

// =============================================
// EXPORT
// =============================================

export default AcademyFooter;