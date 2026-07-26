'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  GraduationCap,
  Sparkles,
  Clock,
  Award,
  Users,
  BookOpen,
  ChevronRight,
  Star,
  CheckCircle2,
  Zap,
  Target,
  Brain,
  Code2,
  PenTool,
  Play,
  User,
  ArrowLeft,
  ChevronDown,
  FileText,
  Video,
  Share2,
  Bookmark,
  ShieldCheck,
  Check,
  Copy,
  Terminal,
  Crown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';

// Mock Course & AI Certification Data
const ALL_COURSES = [
  {
    id: '1',
    title: 'AI Training & Quality Benchmark Certification',
    slug: 'ai-training-fundamentals',
    description: 'Master frontier model evaluation, RLHF alignment principles, and error classification. Required prerequisite for top-tier AI evaluation projects.',
    fullDescription: 'This industry-standard certification equips you with the exact evaluation methodologies used by leading AI research labs. Learn how to identify model hallucinations, evaluate chain-of-thought accuracy, construct unit tests, and write high-precision feedback rubrics.',
    level: 'Foundational',
    levelColor: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400',
    duration: '4 hours self-paced',
    lessons: 18,
    students: 3840,
    rating: 4.9,
    category: 'Model Evaluation',
    unlockedJobCount: 14,
    price: 'Free',
    instructor: {
      name: 'Dr. Sarah Chen',
      role: 'Head of AI Alignment Studies',
      avatar: 'SC',
      bio: 'Former AI alignment researcher at Google DeepMind with a PhD in Machine Learning from Stanford.',
    },
    curriculum: [
      {
        module: 'Module 1: Foundations of RLHF & Model Evaluation',
        lessons: [
          { title: 'The Role of Human Feedback in Frontier LLMs', duration: '12 min', type: 'video' },
          { title: 'Categorizing Hallucinations vs. Logical Fallacies', duration: '18 min', type: 'video' },
          { title: 'Understanding Step-by-Step Reasoning (CoT)', duration: '15 min', type: 'reading' },
          { title: 'Quiz: Spotting Subtle Model Errors', duration: '10 min', type: 'quiz' },
        ]
      },
      {
        module: 'Module 2: Practical Data Annotation & Rubric Design',
        lessons: [
          { title: 'Anatomy of a High-Quality Evaluation Rubric', duration: '15 min', type: 'video' },
          { title: 'Evaluating Code vs. Natural Language Completions', duration: '20 min', type: 'video' },
          { title: 'Interactive Sandbox: Grading Real LLM Outputs', duration: '30 min', type: 'sandbox' },
          { title: 'Audit Practice: Identifying Bias and Safety Breaches', duration: '20 min', type: 'sandbox' },
        ]
      },
      {
        module: 'Module 3: Benchmark Assessment & Certification',
        lessons: [
          { title: 'Best Practices for Speed, Accuracy & Consistency', duration: '15 min', type: 'reading' },
          { title: 'Final Certification Assessment Exam', duration: '45 min', type: 'quiz' },
        ]
      }
    ],
    prerequisites: [
      'Strong written English comprehension and critical thinking skills',
      'No prior programming required (coding-focused tracks available in Module 2)',
      'A desktop web browser for interactive grading sandboxes'
    ],
    learningOutcomes: [
      'Systematically grade LLM completions across truthfulness, helpfulness, and safety',
      'Identify hallucinated claims and verify factual references rapidly',
      'Earn a verified AI Seeker Evaluator Badge attached to your profile',
      'Qualify automatically for $30-$60/hr tier AI evaluation gigs'
    ],
    includes: [
      '18 interactive module lessons & sandbox exercises',
      'Official Verifiable Certificate & Digital Profile Badge',
      'Direct priority indexing in employer search results',
      'Access to private evaluator community channels'
    ]
  },
  {
    id: '2',
    title: 'Advanced Prompt Engineering & Red Teaming',
    slug: 'advanced-prompt-engineering',
    description: 'Learn adversarial testing, system prompt optimization, and guardrail bypass identification for frontier multimodal LLMs.',
    fullDescription: 'Become an elite adversarial tester. Master prompt injection mechanics, jailbreak taxonomy, guardrail stress-testing, and multi-turn prompt chaining techniques.',
    level: 'Advanced Specialist',
    levelColor: 'bg-purple-500/10 text-purple-600 border-purple-500/20 dark:text-purple-400',
    duration: '6 hours self-paced',
    lessons: 24,
    students: 1920,
    rating: 4.95,
    category: 'Safety & Red Teaming',
    unlockedJobCount: 22,
    price: 'Free',
    instructor: {
      name: 'Alex Johnson',
      role: 'Principal Red Teaming Engineer',
      avatar: 'AJ',
      bio: 'Ex-OpenAI safety researcher specializing in adversarial prompt evaluation and system guardrails.',
    },
    curriculum: [
      {
        module: 'Module 1: Adversarial Prompt Dynamics',
        lessons: [
          { title: 'Taxonomy of LLM Safety Guardrails', duration: '20 min', type: 'video' },
          { title: 'Indirect Prompt Injections & Exfiltration Vectors', duration: '25 min', type: 'sandbox' },
        ]
      }
    ],
    prerequisites: [
      'Completion of AI Training Fundamentals or equivalent experience',
      'Understanding of standard LLM architecture limits'
    ],
    learningOutcomes: [
      'Stress-test safety guardrails without violating ethical boundaries',
      'Construct complex multi-turn adversarial prompt chains',
      'Qualify for specialized Red Teaming and Safety Audit contracts'
    ],
    includes: [
      '24 interactive lessons with live sandbox simulator',
      'Verified Red Teaming Credential ID',
      'Direct invitation queue for high-budget safety projects'
    ]
  }
];

// Helper to return lesson type icons
const getLessonIcon = (type: string) => {
  switch (type) {
    case 'video':
      return <Video className="h-3.5 w-3.5 text-blue-500" />;
    case 'reading':
      return <FileText className="h-3.5 w-3.5 text-amber-500" />;
    case 'sandbox':
      return <Terminal className="h-3.5 w-3.5 text-emerald-500" />;
    case 'quiz':
      return <Target className="h-3.5 w-3.5 text-purple-500" />;
    default:
      return <BookOpen className="h-3.5 w-3.5 text-primary" />;
  }
};

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params['course-slug'] || params.slug) as string;

  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set([0, 1]));

  // Locate current course
  const course = ALL_COURSES.find(c => c.slug === slug) || ALL_COURSES[0];

  const toggleModule = (index: number) => {
    setExpandedModules(prev => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleEnroll = () => {
    setIsEnrolling(true);
    setTimeout(() => {
      setIsEnrolling(false);
      alert('Certification module started! Redirecting to Interactive Lab Sandbox...');
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* Top Breadcrumb */}
      <div className="border-b bg-muted/20">
        <div className="container mx-auto px-4 py-3 max-w-6xl">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/academy" className="hover:text-primary transition-colors">AI Skill Academy</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium truncate">{course.title}</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-6xl">

        {/* Back Button */}
        <div className="mb-6">
          <Link href="/academy" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors group">
            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-1 transition-transform" />
            Back to Certifications Catalog
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">

          {/* Main Left Content */}
          <div className="lg:col-span-2 space-y-6">

            {/* Header / Banner Card */}
            <div className="p-6 rounded-xl bg-background border space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className={cn("text-[10px] px-2 py-0.5", course.levelColor)}>
                  {course.level}
                </Badge>
                <Badge variant="secondary" className="text-[10px] px-2 py-0.5 bg-primary/10 text-primary border-primary/20 gap-1">
                  <Sparkles className="h-3 w-3" /> Industry Benchmark
                </Badge>
                <Badge variant="outline" className="text-[10px] px-2 py-0.5">
                  {course.category}
                </Badge>
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">
                {course.title}
              </h1>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {course.fullDescription}
              </p>

              {/* Unlock Highlight Banner */}
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex items-center gap-2.5 text-xs font-semibold">
                <Zap className="h-4 w-4 shrink-0 text-emerald-500" />
                <span>Completing this certification unlocks access to <strong>{course.unlockedJobCount}+ active paid evaluation tasks</strong> on AI Seeker.</span>
              </div>

              {/* Metadata Stats Bar */}
              <div className="pt-4 border-t flex flex-wrap items-center justify-between text-xs text-muted-foreground gap-3">
                <div className="flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-primary" />
                  <span className="font-medium text-foreground">{course.instructor.name}</span>
                </div>
                <div className="flex items-center gap-4 text-[11px]">
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {course.duration}</span>
                  <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" /> {course.lessons} lessons</span>
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {course.students.toLocaleString()} certified</span>
                  <span className="flex items-center gap-1 font-semibold text-foreground"><Star className="h-3 w-3 text-amber-500 fill-amber-500" /> {course.rating}</span>
                </div>
              </div>
            </div>

            {/* Learning Outcomes */}
            <div className="p-6 rounded-xl bg-background border space-y-3">
              <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" /> Skills Verified Upon Completion
              </h2>
              <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
                {course.learningOutcomes.map((outcome, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{outcome}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Curriculum Accordion */}
            <div className="p-6 rounded-xl bg-background border space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-primary" /> Curriculum & Sandbox Modules
                </h2>
                <span className="text-xs text-muted-foreground">{course.lessons} lessons total</span>
              </div>

              <div className="space-y-2">
                {course.curriculum.map((mod, modIdx) => (
                  <div key={modIdx} className="border rounded-lg overflow-hidden">
                    <button
                      onClick={() => toggleModule(modIdx)}
                      className="w-full flex items-center justify-between p-3.5 hover:bg-muted/40 transition-colors text-left bg-muted/10"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-6 h-6 rounded bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                          {modIdx + 1}
                        </div>
                        <span className="font-semibold text-xs sm:text-sm">{mod.module}</span>
                      </div>
                      <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform duration-200", expandedModules.has(modIdx) && "rotate-180")} />
                    </button>

                    {expandedModules.has(modIdx) && (
                      <div className="p-3 border-t bg-background space-y-1.5">
                        {mod.lessons.map((lesson, lessonIdx) => (
                          <div key={lessonIdx} className="flex items-center justify-between p-2 rounded-md hover:bg-muted/30 transition-colors text-xs">
                            <div className="flex items-center gap-2.5">
                              {getLessonIcon(lesson.type)}
                              <span className="font-medium text-foreground">{lesson.title}</span>
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                              <span>{lesson.duration}</span>
                              <Badge variant="outline" className="text-[9px] px-1.5 py-0 capitalize">
                                {lesson.type}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Prerequisites */}
            <div className="p-6 rounded-xl bg-background border space-y-3">
              <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
                <Brain className="h-4 w-4 text-primary" /> Prerequisites
              </h2>
              <ul className="space-y-2">
                {course.prerequisites.map((prereq, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                    <span>{prereq}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Included Features */}
            <div className="p-6 rounded-xl bg-background border space-y-3">
              <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
                <Award className="h-4 w-4 text-primary" /> Credential Perks Included
              </h2>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {course.includes.map((inc, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                    <span>{inc}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Sidebar - Sticky Start Panel */}
          <div className="lg:col-span-1 space-y-4">
            <div className="sticky top-20 space-y-4">

              {/* Start Module Card */}
              <div className="p-5 rounded-xl bg-gradient-to-br from-primary/10 via-background to-background border border-primary/30 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs text-muted-foreground">Tuition Fee</span>
                    <div className="text-2xl font-extrabold text-primary">{course.price}</div>
                  </div>
                  <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-xs">
                    Self-Paced
                  </Badge>
                </div>

                <Button
                  onClick={handleEnroll}
                  className="w-full gap-2 text-xs font-bold"
                  size="default"
                  disabled={isEnrolling}
                >
                  {isEnrolling ? (
                    <>Initializing Lab...</>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Start Certification Free
                    </>
                  )}
                </Button>

                <div className="space-y-2 text-[11px] text-muted-foreground pt-2 border-t">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Instant Digital Certificate & Badge</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Live Evaluation Sandbox Practice</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Auto-qualifies profile for $30-$60/hr gigs</span>
                  </div>
                </div>
              </div>

              {/* Instructor Card */}
              <div className="p-4 rounded-xl bg-background border space-y-3">
                <h4 className="font-bold text-xs text-foreground">Course Instructor</h4>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-xs text-primary shrink-0">
                    {course.instructor.avatar}
                  </div>
                  <div className="space-y-1">
                    <div className="font-semibold text-xs">{course.instructor.name}</div>
                    <div className="text-[11px] text-muted-foreground">{course.instructor.role}</div>
                    <p className="text-[11px] text-muted-foreground leading-normal pt-1">
                      {course.instructor.bio}
                    </p>
                  </div>
                </div>
              </div>

              {/* Share & Save Actions */}
              <div className="p-4 rounded-xl bg-background border space-y-2">
                <h4 className="font-bold text-xs text-foreground">Share Course</h4>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleCopyLink} className="flex-1 text-xs gap-1.5 h-8">
                    {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    {isCopied ? 'Copied' : 'Copy Link'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsSaved(!isSaved)}
                    className="flex-1 text-xs gap-1.5 h-8"
                  >
                    <Bookmark className={cn("h-3.5 w-3.5", isSaved && "fill-primary text-primary")} />
                    {isSaved ? 'Saved' : 'Save'}
                  </Button>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}