'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Mail,
  ChevronRight,
  Shield,
  Zap,
  Users,
  Award,
  BookOpen,
  Briefcase,
  Heart,
  Rocket,
  CheckCircle2,
} from 'lucide-react';
import { FaGithub, FaXTwitter, FaLinkedinIn, FaYoutube } from 'react-icons/fa6';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';

export const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    // Simulate API request delay
    setTimeout(() => {
      setIsLoading(false);
      setIsSubscribed(true);
      setEmail('');
    }, 1000);
  };

  const footerSections = {
    platform: {
      title: 'Platform',
      icon: <Briefcase className="h-4 w-4 text-primary" />,
      links: [
        { href: '/jobs', label: 'Browse All Jobs' },
        { href: '/one-time-gigs', label: 'One-Time Gigs' },
        { href: '/full-time-roles', label: 'Full-Time Roles' },
        { href: '/companies', label: 'Companies' },
      ],
    },
    resources: {
      title: 'Resources',
      icon: <BookOpen className="h-4 w-4 text-primary" />,
      links: [
        { href: '/academy', label: 'AI Academy' },
        { href: '/guides', label: 'Career Guides' },
        { href: '/blog', label: 'Industry Insights' },
        { href: '/tools', label: 'Developer Tools' },
      ],
    },
    company: {
      title: 'Company',
      icon: <Users className="h-4 w-4 text-primary" />,
      links: [
        { href: '/about', label: 'About Us' },
        { href: '/contact', label: 'Contact Support' },
        { href: '/careers', label: "We're Hiring" },
        { href: '/press', label: 'Press Kit' },
      ],
    },
    legal: {
      title: 'Legal',
      icon: <Shield className="h-4 w-4 text-primary" />,
      links: [
        { href: '/privacy', label: 'Privacy Policy' },
        { href: '/terms', label: 'Terms of Service' },
        { href: '/cookies', label: 'Cookie Policy' },
        { href: '/affiliate', label: 'Affiliate Disclosure' },
      ],
    },
  };

  const socialLinks = [
    {
      href: 'https://twitter.com/aiseeker',
      icon: <FaXTwitter className="h-4 w-4" />,
      label: 'Twitter/X',
    },
    {
      href: 'https://linkedin.com/company/aiseeker',
      icon: <FaLinkedinIn className="h-4 w-4" />,
      label: 'LinkedIn',
    },
    {
      href: 'https://github.com/aiseeker',
      icon: <FaGithub className="h-4 w-4" />,
      label: 'GitHub',
    },
    {
      href: 'https://youtube.com/aiseeker',
      icon: <FaYoutube className="h-4 w-4" />,
      label: 'YouTube',
    },
  ];

  const trustBadges = [
    { icon: <Shield className="h-3.5 w-3.5" />, label: 'Verified Jobs' },
    { icon: <Zap className="h-3.5 w-3.5" />, label: 'Real-Time Updates' },
    { icon: <Users className="h-3.5 w-3.5" />, label: '10K+ AI Pros' },
    { icon: <Award className="h-3.5 w-3.5" />, label: 'Top Companies' },
  ];

  return (
    <footer className="relative bg-background border-t border-border/50 pt-16 pb-8 overflow-hidden">
      {/* Top Ambient Glow & Accent Bar */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-primary/5 blur-3xl pointer-events-none rounded-full" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Newsletter Hero Card */}
        <div className="mb-16 relative overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-b from-muted/50 via-muted/20 to-background p-8 md:p-10 shadow-sm">
          <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-primary/10 rounded-full blur-2xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium border border-primary/20">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Weekly AI Career Brief</span>
              </div>
              <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                Get high-paying AI jobs in your inbox
              </h3>
              <p className="text-sm text-muted-foreground max-w-xl">
                Join 10,000+ engineers, annotators, and researchers receiving curated remote AI opportunities every Tuesday.
              </p>
            </div>

            <div className="lg:col-span-5">
              {isSubscribed ? (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <p className="text-sm font-medium">You&apos;re subscribed! Check your inbox soon.</p>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="email"
                      required
                      placeholder="Enter your work email"
                      value={email}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                      className="pl-10 h-11 bg-background/80 border-border/80 focus:border-primary shadow-2xs"
                    />
                  </div>
                  <Button
                    type="submit"
                    loading={isLoading}
                    className="h-11 px-6 bg-primary text-primary-foreground font-medium shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 transition-all"
                  >
                    Subscribe
                    <Rocket className="ml-2 h-4 w-4 shrink-0" />
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Main Footer Navigation Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-12 border-b border-border/60">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-6">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-md shadow-primary/25 group-hover:scale-105 transition-transform duration-200">
                  <Sparkles className="h-5 w-5 text-primary-foreground" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-foreground">
                  AI<span className="text-primary">Seeker</span>
                </span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold leading-none">
                  Premium Job Board
                </span>
              </div>
            </Link>

            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              Connecting remote AI trainers, data annotators, and machine learning engineers with top global platforms and companies.
            </p>

            {/* Trust Badges Pill Grid */}
            <div className="flex flex-wrap gap-2">
              {trustBadges.map((badge, index) => (
                <div
                  key={index}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/60 border border-border/40 px-3 py-1.5 rounded-full"
                >
                  <span className="text-primary">{badge.icon}</span>
                  <span>{badge.label}</span>
                </div>
              ))}
            </div>

            {/* Social Links */}
            <div className="space-y-2 pt-2">
              <span className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Connect with us
              </span>
              <div className="flex items-center gap-2">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-lg border border-border/50 bg-background hover:bg-primary hover:text-primary-foreground hover:border-primary text-muted-foreground transition-all duration-200 shadow-2xs group"
                    aria-label={social.label}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Links Grid */}
          <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-8">
            {Object.entries(footerSections).map(([key, section]) => (
              <div key={key} className="space-y-4">
                <div className="flex items-center gap-2">
                  {section.icon}
                  <h4 className="font-semibold text-foreground text-sm tracking-tight">
                    {section.title}
                  </h4>
                </div>
                <ul className="space-y-2.5">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 inline-flex items-center gap-1 group"
                      >
                        <ChevronRight className="h-3.5 w-3.5 text-primary opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-200" />
                        <span>{link.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Bar & Legal Details */}
        <div className="pt-8 space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>© {currentYear} AI Seeker Inc. All rights reserved.</span>
              <span className="hidden sm:inline text-border">•</span>
              <span className="inline-flex items-center gap-1">
                Made with <Heart className="h-3 w-3 text-red-500 fill-red-500 inline" /> for the global AI talent pool
              </span>
            </div>

            <div className="flex items-center gap-4">
              {/* System Status Indicator */}
              <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-medium text-[11px]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                Systems Operational
              </div>
            </div>
          </div>

          {/* Platform Disclaimer */}
          <p className="text-[11px] text-muted-foreground/60 leading-relaxed text-center md:text-left">
            <strong>Disclaimer:</strong> AI Seeker is an independent job discovery platform connecting professionals with remote artificial intelligence opportunities. We are not directly affiliated with or endorsed by third-party platforms listed unless explicitly stated. All trademarks and logos belong to their respective owners.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;