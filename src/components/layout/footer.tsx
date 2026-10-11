'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ChevronRight,
  Shield,
  Zap,
  Users,
  Award,
  BookOpen,
  Briefcase,
  Heart,
} from 'lucide-react';
import { FaGithub, FaXTwitter, FaLinkedinIn, FaYoutube } from 'react-icons/fa6';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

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
