// src/app/(public)/blog/[slug]/page.tsx
//
// SERVER COMPONENT.
//
// Responsibilities:
//   - Fetch blog post server-side (content in initial HTML)
//   - Fetch related posts (public)
//   - Fetch approved comments (public)
//   - Generate metadata (title, description, canonical, OG, Article JSON-LD)
//   - Return 404 for missing / unpublished / soft-deleted posts
//   - Emit Article (or BlogPosting) + BreadcrumbList JSON-LD
//   - Delegate interactivity (likes, saves, comments) to <BlogDetail />

import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { SITE_URL, SITE_NAME, SITE_OG_IMAGE } from '@/lib/constants/site';

import BlogDetail from './blog-detail';
import type { BlogPost, RelatedPost, Comment } from './types';

// ============================================================
// SERVER FETCH
// ============================================================

async function fetchPost(slug: string) {
  const supabase = await createClient();

  // ----------------------------------------------------------
  // POST + AUTHOR
  // ----------------------------------------------------------
  const { data: postData, error: postError } = await supabase
    .from('blog_posts')
    .select(`
      *,
      profiles!blog_posts_author_id_fkey (
        full_name,
        avatar_url,
        role,
        bio,
        is_admin
      )
    `)
    .eq('slug', slug)
    .eq('is_published', true)
    .is('deleted_at', null)
    .eq('post_type', 'blog')
    .maybeSingle();

  if (postError) {
    console.error('[blog-detail] Supabase error:', postError);
    return null;
  }

  if (!postData) {
    return null;
  }

  const profile = (postData as any).profiles ?? {};

  const isAdminAuthor =
    profile.role === 'admin' ||
    profile.role === 'Admin' ||
    profile.is_admin === true;

  const post: BlogPost = {
    ...(postData as any),
    author_name: profile.full_name || 'Anonymous',
    author_avatar: profile.avatar_url || undefined,
    author_role: profile.role || 'Contributor',
    author_bio: profile.bio || undefined,
    is_admin_author: isAdminAuthor,
    comment_count: (postData as any).comment_count ?? 0,
    like_count: (postData as any).like_count ?? 0,
  };

  // ----------------------------------------------------------
  // COMMENTS (approved only)
  // ----------------------------------------------------------
  const { data: commentsData } = await supabase
    .from('blog_comments')
    .select(`
      *,
      profiles!blog_comments_user_id_fkey (
        full_name,
        avatar_url
      )
    `)
    .eq('post_id', post.id)
    .eq('is_approved', true)
    .order('created_at', { ascending: true });

  const comments: Comment[] = (commentsData ?? []).map((c: any) => {
    const p = c.profiles ?? {};
    return {
      ...c,
      user_name: p.full_name || 'Anonymous',
      user_avatar: p.avatar_url || null,
    };
  });

  // ----------------------------------------------------------
  // RELATED POSTS
  // ----------------------------------------------------------
  let relatedPosts: RelatedPost[] = [];

  if (post.tags && post.tags.length > 0) {
    const { data: relatedData } = await supabase
      .from('blog_posts')
      .select('id, slug, title, excerpt, cover_image, published_at, views, read_time, tags')
      .eq('is_published', true)
      .is('deleted_at', null)
      .eq('post_type', 'blog')
      .neq('id', post.id)
      .overlaps('tags', post.tags.slice(0, 3))
      .order('published_at', { ascending: false })
      .limit(3);

    relatedPosts = (relatedData ?? []) as RelatedPost[];
  }

  return { post, comments, relatedPosts };
}

// ============================================================
// METADATA
// ============================================================

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const supabase = await createClient();

  const { data } = await supabase
    .from('blog_posts')
    .select('title, excerpt, meta_description, content, cover_image, published_at, updated_at, category, tags')
    .eq('slug', slug)
    .eq('is_published', true)
    .is('deleted_at', null)
    .eq('post_type', 'blog')
    .maybeSingle();

  if (!data) {
    return {
      title: 'Article not found',
      robots: { index: false, follow: false },
    };
  }

  const description =
    data.meta_description?.trim() ||
    data.excerpt?.trim() ||
    (data.content ?? '').replace(/\s+/g, ' ').trim().slice(0, 155) ||
    `Read this article on ${SITE_NAME}.`;

  const canonical = `${SITE_URL}/blog/${slug}`;
  const image = data.cover_image || SITE_OG_IMAGE;

  return {
    title: data.title,
    description,
    alternates: { canonical },
    openGraph: {
      title: data.title,
      description,
      url: canonical,
      type: 'article',
      siteName: SITE_NAME,
      ...(data.published_at ? { publishedTime: data.published_at } : {}),
      ...(data.updated_at ? { modifiedTime: data.updated_at } : {}),
      images: [{ url: image }],
    },
    twitter: {
      card: 'summary_large_image',
      title: data.title,
      description,
      images: [image],
    },
  };
}

// ============================================================
// REVALIDATE
// ============================================================

export const revalidate = 600;

// ============================================================
// PAGE
// ============================================================

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const result = await fetchPost(slug);

  if (!result) {
    notFound();
  }

  const { post, comments, relatedPosts } = result;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch user's saved/liked state if authenticated
  let isSaved = false;
  let isLiked = false;

  if (user) {
    const [saved, liked] = await Promise.all([
      supabase
        .from('saved_blog_posts')
        .select('id')
        .eq('user_id', user.id)
        .eq('post_id', post.id)
        .maybeSingle(),
      supabase
        .from('blog_likes')
        .select('id')
        .eq('user_id', user.id)
        .eq('post_id', post.id)
        .maybeSingle(),
    ]);
    isSaved = !!saved.data;
    isLiked = !!liked.data;
  }

  // ----------------------------------------------------------
  // JSON-LD: BlogPosting
  // ----------------------------------------------------------
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title.slice(0, 110),
    description:
      post.meta_description || post.excerpt || post.title,
    ...(post.cover_image ? { image: [post.cover_image] } : {}),
    datePublished: post.published_at,
    dateModified: post.updated_at || post.published_at,
    author: {
      '@type': 'Person',
      name: post.author_name || SITE_NAME,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/Logoicon.svg`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${SITE_URL}/blog/${post.slug}`,
    },
    url: `${SITE_URL}/blog/${post.slug}`,
    ...(post.category ? { articleSection: post.category } : {}),
    ...(post.tags && post.tags.length > 0 ? { keywords: post.tags.join(', ') } : {}),
  };

  // ----------------------------------------------------------
  // JSON-LD: BreadcrumbList
  // ----------------------------------------------------------
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: `${SITE_URL}/blog/${post.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <BlogDetail
        post={post}
        comments={comments}
        relatedPosts={relatedPosts}
        isAuthenticated={!!user}
        initialIsSaved={isSaved}
        initialIsLiked={isLiked}
      />
    </>
  );
}
