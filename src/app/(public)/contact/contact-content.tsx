// src/app/(public)/contact/contact-content.tsx

'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  Mail,
  MapPin,
  Phone,
  Send,
  CheckCircle,
  Sparkles,
  MessageSquare,
  Clock,
  Globe,
  ArrowRight,
  User,
  Building2,
  AlertCircle,
  HelpCircle,
  Shield,
  Zap,
  Briefcase,
  Headphones,
  GraduationCap,
  FileCheck,
  Check,
  AtSign,
  MessageCircle,
  Users,
  Code2,
  Loader2,
  X,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Paperclip,
  Image,
  File,
  FileText,
  CheckCircle2,
  AlarmClock,
  Ticket,
  History,
  Star,
  BadgeCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/providers/toast-provider';
import { useAuth } from '@/providers/auth-provider';
import { useCountry } from '@/providers/country-provider';
import { ErrorBoundary } from '@/components/shared/error-boundary';

// =============================================
// TYPES
// =============================================

interface FormData {
  name: string;
  email: string;
  inquiryType: string;
  subject: string;
  message: string;
  priority: 'normal' | 'urgent';
  attachment: File | null;
}

interface Ticket {
  id: string;
  ticket_number: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  created_at: string;
  subject: string;
}

// =============================================
// CONSTANTS
// =============================================

const SUPPORT_CHANNELS = [
  {
    icon: <Headphones className="h-5 w-5" />,
    title: 'Evaluator Helpdesk',
    description: 'Assistance with tasks, payout verification & sandboxes.',
    contact: 'evaluators@aiseeker.com',
    link: 'mailto:evaluators@aiseeker.com',
    badge: 'Fastest for Candidates',
    color: 'from-blue-500/10 via-blue-500/5 to-transparent border-blue-500/20',
    textColor: 'text-blue-500',
  },
  {
    icon: <Building2 className="h-5 w-5" />,
    title: 'Enterprise Partnerships',
    description:
      'Post AI training tasks, hire RLHF experts & safety red teamers.',
    contact: 'partners@aiseeker.com',
    link: 'mailto:partners@aiseeker.com',
    badge: 'For AI Labs & Employers',
    color:
      'from-purple-500/10 via-purple-500/5 to-transparent border-purple-500/20',
    textColor: 'text-purple-500',
  },
  {
    icon: <GraduationCap className="h-5 w-5" />,
    title: 'Academy & Sandbox Appeals',
    description: 'Credential verification, assessment retakes & skill badges.',
    contact: 'academy@aiseeker.com',
    link: 'mailto:academy@aiseeker.com',
    badge: 'Skill Certification',
    color:
      'from-emerald-500/10 via-emerald-500/5 to-transparent border-emerald-500/20',
    textColor: 'text-emerald-500',
  },
  {
    icon: <Users className="h-5 w-5" />,
    title: 'Community & Discord',
    description: 'Connect with 15k+ prompt engineers & RLHF specialists.',
    contact: 'discord.gg/aiseeker',
    link: 'https://discord.gg/aiseeker',
    badge: '24/7 Community Support',
    color: 'from-amber-500/10 via-amber-500/5 to-transparent border-amber-500/20',
    textColor: 'text-amber-500',
  },
];

const INQUIRY_TYPES = [
  { value: 'evaluator', label: 'AI Evaluator & Task Support' },
  { value: 'partner', label: 'Enterprise / AI Model Developer Partnership' },
  { value: 'academy', label: 'Academy, Sandbox & Badge Verification Appeal' },
  { value: 'technical', label: 'Technical Issue / Bug Report' },
  { value: 'payout', label: 'Payout & Payment Inquiry' },
  { value: 'general', label: 'General Platform Inquiry' },
];

const FAQS = [
  {
    question: 'How do I pass the AI Seeker qualification assessment?',
    answer:
      'Head over to the AI Seeker Academy to complete playbooks on Chain-of-Thought (CoT) logic auditing, RLHF preference ranking, or adversarial red-teaming. Passing the associated sandbox assessment unlocks verified skill badges on your profile.',
  },
  {
    question: 'How do payouts work for completed AI evaluation tasks?',
    answer:
      'Once your task evaluations pass quality review by employer reviewers or AI benchmark validators, funds are credited directly to your AI Seeker balance and can be withdrawn via Stripe, Wise, or direct bank transfer.',
  },
  {
    question: 'How can AI labs & companies hire evaluated trainers?',
    answer:
      'Enterprise clients can post paid evaluation projects or search our directory of verified AI trainers, filterable by specific credentials like CoT auditing, math logic verification, or multi-turn red-teaming.',
  },
  {
    question: 'Are AI Seeker Academy playbooks free to read?',
    answer:
      'Yes! All playbooks, technical prompt guides, and training documentation on AI Seeker are 100% free for community members and registered evaluators.',
  },
  {
    question: 'What should I do if my task submission was rejected?',
    answer:
      'Review the justification feedback in your dashboard. If you believe your CoT logic or evaluation was correctly structured according to guidelines, you can file a review appeal directly with our Academy team.',
  },
  {
    question: 'Can enterprise clients request custom evaluation playbooks?',
    answer:
      'Yes. Our team works closely with frontier AI developers to build custom evaluation benchmarks, domain-specific guidelines, and sandbox testing workflows.',
  },
];

const OFFICES = [
  {
    city: 'San Francisco, CA',
    address: '500 Howard Street, Suite 400',
    country: 'United States',
    tag: 'AI Research & Partnerships',
  },
  {
    city: 'Lagos, Nigeria',
    address: '42 Awolowo Road, Ikoyi',
    country: 'Nigeria',
    tag: 'Global Evaluator Operations',
  },
  {
    city: 'London, UK',
    address: '25 City Road, Shoreditch',
    country: 'United Kingdom',
    tag: 'EMEA Enterprise Operations',
  },
];

// =============================================
// CONTENT COMPONENT
// =============================================

function ContactContent() {
  const { addError, addSuccess, addInfo } = useToast();
  const { user } = useAuth();
  const { selectedCountry } = useCountry();
  const supabase = createClient();

  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    inquiryType: 'evaluator',
    subject: '',
    message: '',
    priority: 'normal',
    attachment: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ticketNumber, setTicketNumber] = useState<string>('');
  const [ticketHistory, setTicketHistory] = useState<Ticket[]>([]);
  const [showTicketHistory, setShowTicketHistory] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);
  const [showFaqs, setShowFaqs] = useState<Record<number, boolean>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      try {
        const { data } = await supabase
          .from('profiles')
          .select('full_name, email')
          .eq('id', user.id)
          .single();

        if (data?.full_name) {
          setFormData((prev) => ({
            ...prev,
            name: data.full_name || '',
            email: user.email || data.email || '',
          }));
        } else {
          setFormData((prev) => ({ ...prev, email: user.email || '' }));
        }
      } catch {
        // Silently fail - user can fill manually
      }
    };
    fetchProfile();

    const fetchTickets = async () => {
      if (!user?.id) return;

      try {
        const { data } = await supabase
          .from('contact_messages')
          .select('id, ticket_number, status, created_at, subject')
          .eq('user_id', user.id)
          .is('deleted_at', null)
          .order('created_at', { ascending: false })
          .limit(5);

        if (data) {
          setTicketHistory(data);
        }
      } catch {
        // Silently fail
      }
    };
    fetchTickets();
  }, [user, supabase]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (name === 'message') {
      setCharCount(value.length);
    }
  };

  const handleFileAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        addError('File size must be less than 5MB');
        return;
      }
      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'application/pdf',
        'text/plain',
      ];
      if (!allowedTypes.includes(file.type)) {
        addError('Please upload JPG, PNG, GIF, PDF, or TXT files only');
        return;
      }
      setFormData((prev) => ({ ...prev, attachment: file }));
      addInfo(`File attached: ${file.name}`);
    }
  };

  const removeAttachment = () => {
    setFormData((prev) => ({ ...prev, attachment: null }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const fakeEvent = {
        target: { files: [file] },
      } as unknown as React.ChangeEvent<HTMLInputElement>;
      handleFileAttachment(fakeEvent);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = 'Full name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 15) {
      newErrors.message =
        'Please provide a detailed description (min 15 characters)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const timestamp = Date.now().toString(36).toUpperCase();
      const random = Math.random().toString(36).substring(2, 6).toUpperCase();
      const ticketNumber = `AIS-${timestamp.slice(-4)}-${random}`;

      const { data, error } = await supabase
        .from('contact_messages')
        .insert({
          name: formData.name,
          email: formData.email,
          inquiry_type: formData.inquiryType,
          subject: formData.subject,
          message: formData.message,
          user_id: user?.id || null,
          priority: formData.priority,
          status: 'pending',
          ticket_number: ticketNumber,
          country: selectedCountry || null,
          user_agent:
            typeof window !== 'undefined' ? navigator.userAgent : null,
        })
        .select()
        .single();

      if (error) throw error;

      await supabase.from('user_activity').insert({
        user_id: user?.id || null,
        action_type: 'contact_submission',
        entity_type: 'contact_message',
        entity_id: data?.id || null,
        metadata: {
          inquiry_type: formData.inquiryType,
          priority: formData.priority,
          ticket_number: ticketNumber,
          timestamp: new Date().toISOString(),
        },
      });

      setTicketNumber(ticketNumber);
      setIsSubmitted(true);
      addSuccess(
        `Ticket ${ticketNumber} created successfully! We'll respond within 24 hours.`,
      );

      setFormData({
        name: '',
        email: '',
        inquiryType: 'evaluator',
        subject: '',
        message: '',
        priority: 'normal',
        attachment: null,
      });
      setCharCount(0);
    } catch (error: any) {
      console.error('Error submitting contact form:', error);
      addError('Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleFaq = (index: number) => {
    setShowFaqs((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { className: string; label: string }> = {
      pending: {
        className: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
        label: 'Pending',
      },
      in_progress: {
        className: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
        label: 'In Progress',
      },
      resolved: {
        className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
        label: 'Resolved',
      },
      closed: {
        className: 'bg-muted/10 text-muted-foreground border-border/20',
        label: 'Closed',
      },
    };
    const variant = variants[status] || variants.pending;
    return <Badge className={variant.className}>{variant.label}</Badge>;
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero */}
      <section className="relative overflow-hidden border-b bg-muted/20 py-12 md:py-16">
        <div className="container mx-auto px-4 max-w-5xl text-center relative z-10 space-y-4">
          <Badge
            variant="outline"
            className="bg-primary/10 text-primary border-primary/20 px-3 py-1 font-semibold text-xs"
          >
            <MessageSquare className="h-3.5 w-3.5 mr-1.5" />
            AI Seeker Support &amp; Partnerships
          </Badge>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
            How Can We Support Your <br />
            <span className="bg-gradient-to-r from-primary via-primary/80 to-blue-500 bg-clip-text text-transparent">
              AI Evaluation &amp; Training Journey?
            </span>
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Whether you are an AI trainer needing evaluation support, an
            enterprise lab looking to post tasks, or an academy student
            appealing a skill badge assessment, our specialist team is here to
            help.
          </p>

          <div className="flex flex-wrap justify-center gap-6 pt-4 text-xs">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <span className="font-medium">Avg response: &lt; 4h</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span className="font-medium">98% satisfaction rate</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-500" />
              <span className="font-medium">15k+ community members</span>
            </div>
          </div>
        </div>
      </section>

      {/* Support Channels */}
      <section className="border-b py-10 bg-background">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SUPPORT_CHANNELS.map((channel, index) => (
              <a
                key={index}
                href={channel.link}
                target={
                  channel.title.includes('Community') ? '_blank' : undefined
                }
                rel={
                  channel.title.includes('Community')
                    ? 'noopener noreferrer'
                    : undefined
                }
                className={cn(
                  'p-5 rounded-xl border bg-gradient-to-b transition-all hover:border-primary/40 hover:shadow-md flex flex-col justify-between space-y-3 group',
                  channel.color,
                )}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div
                      className={cn(
                        'p-2 rounded-lg bg-background border shadow-xs',
                        channel.textColor,
                      )}
                    >
                      {channel.icon}
                    </div>
                    <Badge
                      variant="secondary"
                      className="text-[9px] px-1.5 py-0 font-medium"
                    >
                      {channel.badge}
                    </Badge>
                  </div>
                  <h3 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                    {channel.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-normal">
                    {channel.description}
                  </p>
                </div>
                <div className="text-xs font-semibold text-primary flex items-center gap-1 pt-2 border-t border-border/40">
                  <span>{channel.contact}</span>
                  <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform ml-auto" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Main */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid lg:grid-cols-5 gap-8">
            {/* Contact Form */}
            <div className="lg:col-span-3">
              <div className="p-6 sm:p-8 rounded-xl bg-background border space-y-6 shadow-xs">
                <div>
                  <h2 className="text-xl font-bold tracking-tight">
                    Send a Direct Message
                  </h2>
                  <p className="text-xs text-muted-foreground mt-1">
                    Select your inquiry domain to route your ticket directly to
                    the appropriate AI Seeker support team.
                  </p>
                </div>

                {isSubmitted ? (
                  <div className="text-center py-10 space-y-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 p-6">
                    <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                      <CheckCircle className="h-7 w-7" />
                    </div>
                    <h3 className="text-lg font-bold text-foreground">
                      Message Received!
                    </h3>
                    {ticketNumber && (
                      <div className="bg-background/50 border border-emerald-500/20 rounded-lg p-3 inline-block">
                        <p className="text-xs text-muted-foreground">
                          Your Ticket Number
                        </p>
                        <p className="text-lg font-mono font-bold text-primary">
                          {ticketNumber}
                        </p>
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
                      Thank you for contacting AI Seeker. A team member
                      specializing in your inquiry domain will review your
                      message and reply within 24 hours.
                    </p>
                    <Button
                      onClick={() => setIsSubmitted(false)}
                      variant="outline"
                      size="sm"
                      className="text-xs gap-1.5"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Send Another Inquiry
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5 text-foreground">
                        Inquiry Category{' '}
                        <span className="text-destructive">*</span>
                      </label>
                      <select
                        name="inquiryType"
                        value={formData.inquiryType}
                        onChange={handleChange}
                        className="w-full text-xs h-9 rounded-md border border-input bg-background px-3 py-1 shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      >
                        {INQUIRY_TYPES.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="name"
                          className="block text-xs font-semibold mb-1.5"
                        >
                          Full Name{' '}
                          <span className="text-destructive">*</span>
                        </label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                          <Input
                            id="name"
                            name="name"
                            placeholder="e.g. Alex Johnson"
                            value={formData.name}
                            onChange={handleChange}
                            className={cn(
                              'pl-9 text-xs h-9',
                              errors.name && 'border-destructive',
                            )}
                          />
                        </div>
                        {errors.name && (
                          <p className="text-[11px] text-destructive mt-1 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" /> {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="email"
                          className="block text-xs font-semibold mb-1.5"
                        >
                          Email Address{' '}
                          <span className="text-destructive">*</span>
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="alex@example.com"
                            value={formData.email}
                            onChange={handleChange}
                            className={cn(
                              'pl-9 text-xs h-9',
                              errors.email && 'border-destructive',
                            )}
                          />
                        </div>
                        {errors.email && (
                          <p className="text-[11px] text-destructive mt-1 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" /> {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="subject"
                        className="block text-xs font-semibold mb-1.5"
                      >
                        Subject <span className="text-destructive">*</span>
                      </label>
                      <Input
                        id="subject"
                        name="subject"
                        placeholder="e.g. Question about CoT sandbox feedback or payout status"
                        value={formData.subject}
                        onChange={handleChange}
                        className={cn(
                          'text-xs h-9',
                          errors.subject && 'border-destructive',
                        )}
                      />
                      {errors.subject && (
                        <p className="text-[11px] text-destructive mt-1 flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />{' '}
                          {errors.subject}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="message"
                        className="block text-xs font-semibold mb-1.5"
                      >
                        Message Details{' '}
                        <span className="text-destructive">*</span>
                      </label>
                      <Textarea
                        id="message"
                        name="message"
                        placeholder="Please include task IDs, sandbox details, or specific feedback to help us assist you faster..."
                        value={formData.message}
                        onChange={handleChange}
                        rows={5}
                        className={cn(
                          'text-xs min-h-[100px]',
                          errors.message && 'border-destructive',
                        )}
                      />
                      {errors.message ? (
                        <p className="text-[11px] text-destructive mt-1 flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />{' '}
                          {errors.message}
                        </p>
                      ) : (
                        <div className="text-[10px] text-muted-foreground mt-1 text-right">
                          {charCount} characters (min 15)
                        </div>
                      )}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="priority"
                          className="block text-xs font-semibold mb-1.5"
                        >
                          Priority
                        </label>
                        <select
                          name="priority"
                          value={formData.priority}
                          onChange={handleChange}
                          className="w-full text-xs h-9 rounded-md border border-input bg-background px-3 py-1 shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        >
                          <option value="normal">Normal</option>
                          <option value="urgent">
                            Urgent - Critical Issue
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1.5">
                          Attachment (Optional)
                        </label>
                        <div
                          className={cn(
                            'relative border-2 border-dashed rounded-lg p-3 text-center transition-all cursor-pointer',
                            isDragOver
                              ? 'border-primary bg-primary/5'
                              : 'border-muted-foreground/30 hover:border-primary/50',
                            formData.attachment &&
                              'border-emerald-500/50 bg-emerald-500/5',
                          )}
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <input
                            ref={fileInputRef}
                            type="file"
                            className="hidden"
                            onChange={handleFileAttachment}
                            accept="image/*,.pdf,.txt"
                          />
                          {formData.attachment ? (
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 text-xs">
                                <FileText className="h-4 w-4 text-emerald-500" />
                                <span className="truncate">
                                  {formData.attachment.name}
                                </span>
                                <span className="text-[10px] text-muted-foreground">
                                  (
                                  {(
                                    formData.attachment.size / 1024
                                  ).toFixed(1)}{' '}
                                  KB)
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeAttachment();
                                }}
                                className="p-1 hover:bg-muted rounded"
                              >
                                <X className="h-3.5 w-3.5 text-muted-foreground" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                              <Paperclip className="h-4 w-4" />
                              <span>Drop file here or click to upload</span>
                              <span className="text-[10px]">
                                (JPG, PNG, PDF, TXT - 5MB max)
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full gap-2 text-xs font-bold h-10"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Sending Inquiry...
                        </>
                      ) : (
                        <>
                          <Send className="h-3.5 w-3.5" />
                          Submit Inquiry
                        </>
                      )}
                    </Button>

                    <p className="text-[11px] text-muted-foreground text-center flex items-center justify-center gap-1 pt-1">
                      <Shield className="h-3 w-3 text-emerald-500" />
                      Your communication is encrypted. We respect candidate
                      privacy &amp; NDAs.
                    </p>
                  </form>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-2 space-y-4">
              {user && ticketHistory.length > 0 && (
                <div className="p-5 rounded-xl bg-background border space-y-3">
                  <button
                    onClick={() => setShowTicketHistory(!showTicketHistory)}
                    className="w-full flex items-center justify-between text-left"
                  >
                    <h3 className="font-bold text-xs text-foreground flex items-center gap-1.5">
                      <History className="h-4 w-4 text-primary" /> Your Recent
                      Tickets
                    </h3>
                    {showTicketHistory ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </button>

                  {showTicketHistory && (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {ticketHistory.map((ticket) => (
                        <Link
                          key={ticket.id}
                          href={`/dashboard/support/${ticket.id}`}
                          className="flex items-center justify-between p-2 rounded-lg bg-muted/20 text-xs hover:bg-muted/40 hover:border hover:border-primary/30 transition-all group"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-foreground group-hover:text-primary transition-colors">
                              {ticket.ticket_number}
                            </div>
                            <div className="text-[10px] text-muted-foreground truncate max-w-[120px]">
                              {ticket.subject}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {getStatusBadge(ticket.status)}
                            <span className="text-[10px] text-muted-foreground">
                              {new Date(ticket.created_at).toLocaleDateString()}
                            </span>
                            <ChevronRight className="h-3 w-3 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="p-5 rounded-xl bg-background border space-y-4">
                <h3 className="font-bold text-xs text-foreground flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-primary" /> AI Seeker Global
                  Operations
                </h3>
                <div className="space-y-3">
                  {OFFICES.map((office, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2.5 text-xs"
                    >
                      <div className="p-1.5 rounded-md bg-primary/10 text-primary shrink-0 mt-0.5">
                        <MapPin className="h-3.5 w-3.5" />
                      </div>
                      <div className="space-y-0.5">
                        <div className="font-bold text-foreground">
                          {office.city}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {office.address}
                        </div>
                        <Badge
                          variant="outline"
                          className="text-[9px] px-1.5 py-0 mt-1 border-primary/20 text-primary"
                        >
                          {office.tag}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-xl bg-background border space-y-3 text-xs">
                <h3 className="font-bold text-foreground flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-primary" /> Support Response
                  SLA
                </h3>
                <div className="space-y-2 text-muted-foreground">
                  <div className="flex justify-between py-1 border-b">
                    <span>Verified Evaluators</span>
                    <span className="font-semibold text-foreground">
                      &lt; 12 Hours
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b">
                    <span>Enterprise &amp; AI Labs</span>
                    <span className="font-semibold text-foreground">
                      &lt; 4 Hours
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>General &amp; Academy</span>
                    <span className="font-semibold text-foreground">
                      &lt; 24 Hours
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-xl bg-primary/5 border border-primary/20 space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-xs text-primary">
                  <FileCheck className="h-4 w-4" /> Evaluator Protection
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  All evaluations and sandbox test attempts submitted through AI
                  Seeker are protected under strict reviewer quality guidelines
                  and transparent payment guarantees.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-12 bg-muted/20 border-t">
        <div className="container mx-auto px-4 max-w-4xl space-y-8">
          <div className="text-center space-y-2">
            <Badge
              variant="outline"
              className="bg-primary/10 text-primary border-primary/20 text-[10px] px-2.5 py-0.5"
            >
              <HelpCircle className="h-3 w-3 mr-1" />
              Frequently Asked Questions
            </Badge>
            <h2 className="text-2xl font-bold tracking-tight">
              Got Questions About AI Seeker?
            </h2>
            <p className="text-xs text-muted-foreground">
              Everything you need to know about model evaluation tasks, skill
              badges, and candidate profiles.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {FAQS.map((faq, index) => (
              <div
                key={index}
                className="p-4 rounded-xl bg-background border space-y-2 hover:border-primary/30 transition-colors"
              >
                <h4 className="font-bold text-xs text-foreground flex items-start gap-2">
                  <span className="text-primary font-mono text-xs">Q.</span>
                  {faq.question}
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed pl-4">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 bg-gradient-to-br from-primary/90 via-primary to-blue-700 text-white relative overflow-hidden">
        <div className="container mx-auto px-4 max-w-4xl text-center space-y-5 relative z-10">
          <Badge className="bg-white/20 text-white border-white/30 text-[10px] px-2.5 py-0.5">
            <Sparkles className="h-3 w-3 mr-1" /> Join the AI Evaluation
            Workforce
          </Badge>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Ready to Start Auditing &amp; Training AI Models?
          </h2>

          <p className="text-xs sm:text-sm text-white/90 max-w-xl mx-auto leading-relaxed">
            Take your first CoT logic auditing playbook assessment or explore
            active RLHF &amp; prompt engineering jobs today.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button
              asChild
              size="sm"
              variant="secondary"
              className="font-bold text-xs h-9 px-4 gap-1.5"
            >
              <Link href="/academy">
                <GraduationCap className="h-4 w-4" /> Start Academy Sandbox
              </Link>
            </Button>
            <Button
              asChild
              size="sm"
              variant="outline"
              className="text-xs h-9 px-4 border-white/30 text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/jobs">
                <Briefcase className="h-4 w-4 mr-1.5" /> Browse Paid Tasks
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

// =============================================
// EXPORT WITH ERROR BOUNDARY
// =============================================

export default function ContactContentWrapper() {
  return (
    <ErrorBoundary
      variant="hero"
      showReport={true}
      onError={(error, errorInfo) => {
        console.error('Contact page error:', error);
        if (
          typeof window !== 'undefined' &&
          process.env.NODE_ENV === 'production'
        ) {
          // Send to your error tracking service
        }
      }}
      onReset={() => {
        window.location.reload();
      }}
    >
      <ContactContent />
    </ErrorBoundary>
  );
}
