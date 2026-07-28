'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
    BookOpen,
    Search,
    Calendar,
    Clock,
    User,
    Tag,
    ArrowRight,
    Sparkles,
    Bookmark,
    Share2,
    Filter,
    TrendingUp,
    Layers,
    FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils/cn';

// Types with flexible any support
export interface BlogPost {
    id: string;
    title: string;
    excerpt: string;
    category: string;
    author: {
        name: string;
        avatar?: string;
        role?: string;
    };
    publishedAt: string;
    readTime: string;
    image?: string;
    slug: string;
    featured?: boolean;
    [key: string]: any;
}

export interface BlogListProps {
    posts?: BlogPost[];
    loading?: boolean;
    onReadPost?: (post: BlogPost) => void;
    className?: string;
    [key: string]: any;
}

// Default mock blog posts tailored for modern frontend engineering & tech careers
const DEFAULT_BLOG_POSTS: BlogPost[] = [
    {
        id: 'post-1',
        title: 'Mastering Next.js App Router: Advanced Server Components & Data Fetching',
        excerpt: 'Explore best practices for architecting high-performance web applications using React Server Components, streaming, and advanced caching strategies.',
        category: 'Engineering',
        author: {
            name: 'Alex Rivers',
            role: 'Principal Frontend Architect',
        },
        publishedAt: 'July 24, 2026',
        readTime: '6 min read',
        slug: 'mastering-nextjs-app-router',
        featured: true,
    },
    {
        id: 'post-2',
        title: 'Designing Accessible UI with Tailwind CSS and Radix Primitives',
        excerpt: 'Learn how to build bulletproof, fully accessible component libraries and design systems that scale effortlessly across dark and light modes.',
        category: 'UI/UX Design',
        author: {
            name: 'Elena Rostova',
            role: 'Design Systems Lead',
        },
        publishedAt: 'July 18, 2026',
        readTime: '4 min read',
        slug: 'designing-accessible-ui-tailwind',
    },
    {
        id: 'post-3',
        title: 'Supabase vs. Firebase: Choosing the Right Backend for Modern React Apps',
        excerpt: 'A comprehensive performance, security, and developer experience comparison for frontend engineers building full-stack applications in 2026.',
        category: 'Backend',
        author: {
            name: 'Marcus Chen',
            role: 'Full Stack Engineer',
        },
        publishedAt: 'July 12, 2026',
        readTime: '8 min read',
        slug: 'supabase-vs-firebase-2026',
    },
    {
        id: 'post-4',
        title: 'Transitioning from Student to Frontend Engineer: My Top 5 Learnings',
        excerpt: 'Practical advice on portfolio building, technical interviews, and navigating your first professional software engineering role.',
        category: 'Career Growth',
        author: {
            name: 'Jordan Taylor',
            role: 'Frontend Developer',
        },
        publishedAt: 'July 5, 2026',
        readTime: '5 min read',
        slug: 'transitioning-student-frontend-engineer',
    },
];

export const BlogList = ({
    posts = DEFAULT_BLOG_POSTS,
    loading = false,
    onReadPost,
    className,
    ...props
}: BlogListProps) => {
    const [blogPosts, setBlogPosts] = useState<BlogPost[]>(posts);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('All');

    // Extract unique categories
    const categories = ['All', ...Array.from(new Set(blogPosts.map((p) => p.category)))];

    // Filter posts
    const filteredPosts = blogPosts.filter((post) => {
        const matchesSearch =
            post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
            post.author.name.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    // Featured post
    const featuredPost = blogPosts.find((p) => p.featured) || blogPosts[0];

    // Loading skeleton state
    if (loading) {
        return (
            <div className={cn('space-y-8', className)}>
                <div className="p-8 rounded-3xl bg-white/75 dark:bg-zinc-950/75 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl space-y-6">
                    <Skeleton className="h-8 w-64 rounded-xl bg-muted/60" />
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="p-6 rounded-2xl bg-white/40 dark:bg-zinc-900/40 border border-white/10 space-y-4">
                                <Skeleton className="h-4 w-24 rounded-lg" />
                                <Skeleton className="h-6 w-full rounded-xl" />
                                <Skeleton className="h-16 w-full rounded-xl" />
                                <div className="flex items-center justify-between pt-4">
                                    <Skeleton className="h-4 w-28 rounded-lg" />
                                    <Skeleton className="h-4 w-16 rounded-lg" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div
            className={cn('space-y-8', className)}
            {...props}
        >
            {/* Header & Search Control */}
            <div className="p-8 rounded-3xl bg-white/75 dark:bg-zinc-950/75 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl shadow-rose-500/5 space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex items-center gap-3.5">
                        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 shadow-sm text-rose-500">
                            <BookOpen className="h-6 w-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
                                Engineering & Tech Blog
                                <Badge variant="secondary" className="bg-rose-500/10 text-rose-500 border-rose-500/20 font-bold px-2.5 py-0.5 rounded-lg text-xs">
                                    {blogPosts.length} Articles
                                </Badge>
                            </h2>
                            <p className="text-xs font-semibold text-muted-foreground mt-0.5">
                                Insights, architectural breakdowns, and career advice for modern developers
                            </p>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="relative w-full lg:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="text"
                            placeholder="Search articles, authors..."
                            value={searchQuery}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                            className="pl-11 h-11 rounded-2xl bg-background/60 border-white/25 backdrop-blur-sm text-xs font-semibold focus:ring-2 focus:ring-rose-500/50"
                        />
                    </div>
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground mr-2 flex items-center gap-1">
                        <Filter className="h-3 w-3" /> Filter:
                    </span>
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={cn(
                                'px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 border shadow-sm',
                                selectedCategory === cat
                                    ? 'bg-rose-600 text-white border-rose-600 shadow-rose-500/25 scale-105'
                                    : 'bg-background/60 hover:bg-rose-500/10 hover:text-rose-600 text-muted-foreground border-white/20'
                            )}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Featured Post Banner (if no active restrictive search) */}
            {featuredPost && selectedCategory === 'All' && !searchQuery && (
                <div className="relative p-8 lg:p-10 rounded-3xl bg-gradient-to-br from-rose-500/10 via-background/80 to-purple-500/10 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-xl overflow-hidden group">
                    <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 max-w-2xl space-y-4">
                        <div className="flex items-center gap-2.5">
                            <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20 font-bold px-3 py-1 rounded-xl text-xs flex items-center gap-1">
                                <Sparkles className="h-3.5 w-3.5" /> Featured Article
                            </Badge>
                            <span className="text-xs font-semibold text-muted-foreground">{featuredPost.category}</span>
                        </div>

                        <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground group-hover:text-rose-500 transition-colors">
                            {featuredPost.title}
                        </h3>

                        <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                            {featuredPost.excerpt}
                        </p>

                        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-semibold text-muted-foreground">
                            <span className="inline-flex items-center gap-1.5 text-foreground font-bold">
                                <User className="h-4 w-4 text-rose-500" />
                                {featuredPost.author.name}
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                {featuredPost.publishedAt}
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <Clock className="h-4 w-4 text-muted-foreground" />
                                {featuredPost.readTime}
                            </span>
                        </div>

                        <div className="pt-4">
                            <Button
                                asChild
                                className="rounded-2xl font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-500/25 px-6 py-5 h-auto gap-2 group-hover:translate-x-1 transition-transform"
                            >
                                <Link
                                    href={`/blog/${featuredPost.slug}`}
                                    onClick={() => onReadPost?.(featuredPost)}
                                >
                                    Read Full Article
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Blog Grid */}
            {filteredPosts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredPosts.map((post) => (
                        <div
                            key={post.id}
                            className={cn(
                                'group flex flex-col justify-between p-6 rounded-3xl bg-white/75 dark:bg-zinc-950/75 backdrop-blur-2xl',
                                'border border-white/20 dark:border-white/10 shadow-xl shadow-rose-500/5',
                                'transition-all duration-300 hover:border-rose-500/40 hover:shadow-2xl hover:scale-[1.02]'
                            )}
                        >
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <Badge variant="outline" className="bg-rose-500/10 text-rose-500 border-rose-500/20 font-bold px-2.5 py-1 rounded-xl text-xs">
                                        {post.category}
                                    </Badge>
                                    <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                                        <Clock className="h-3.5 w-3.5" />
                                        {post.readTime}
                                    </span>
                                </div>

                                <h3 className="text-lg font-black tracking-tight text-foreground group-hover:text-rose-500 transition-colors line-clamp-2">
                                    {post.title}
                                </h3>

                                <p className="text-xs font-medium text-muted-foreground leading-relaxed line-clamp-3">
                                    {post.excerpt}
                                </p>
                            </div>

                            <div className="pt-6 mt-6 border-t border-white/10 dark:border-white/5 space-y-4">
                                <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                                    <span className="inline-flex items-center gap-1.5 text-foreground font-bold">
                                        <div className="w-7 h-7 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500 text-xs font-black">
                                            {post.author.name.charAt(0)}
                                        </div>
                                        {post.author.name}
                                    </span>
                                    <span>{post.publishedAt}</span>
                                </div>

                                <Button
                                    asChild
                                    variant="outline"
                                    className="w-full rounded-2xl font-bold border-white/20 bg-background/50 hover:bg-rose-500/10 hover:text-rose-600 hover:border-rose-500/30 gap-1.5 transition-colors"
                                >
                                    <Link
                                        href={`/blog/${post.slug}`}
                                        onClick={() => onReadPost?.(post)}
                                    >
                                        Read Article
                                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                /* Empty State */
                <div className="text-center py-16 px-4 rounded-3xl bg-white/40 dark:bg-zinc-900/40 backdrop-blur-xl border border-white/10 space-y-4">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 shadow-inner">
                        <FileText className="h-8 w-8" />
                    </div>
                    <div className="space-y-1">
                        <h3 className="text-lg font-bold text-foreground">No articles found</h3>
                        <p className="text-xs font-medium text-muted-foreground max-w-sm mx-auto">
                            We couldn't find any articles matching your search query or selected category. Try a different term.
                        </p>
                    </div>
                    <div className="pt-2">
                        <Button
                            onClick={() => {
                                setSearchQuery('');
                                setSelectedCategory('All');
                            }}
                            className="rounded-2xl font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-500/25 px-6"
                        >
                            Reset Filters
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BlogList;