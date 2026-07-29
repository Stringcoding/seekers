'use client';

import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils/cn';

// =============================================
// 1. LINEAR PROGRESS COMPONENT
// =============================================

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
    value?: number;
    max?: number;
    variant?: 'default' | 'success' | 'warning' | 'destructive' | 'premium';
    size?: 'sm' | 'default' | 'lg';
    showLabel?: boolean;
    labelPosition?: 'inside' | 'outside' | 'right';
    labelFormat?: (value: number, max: number) => string;
    animated?: boolean;
    striped?: boolean;
    glow?: boolean;
    indeterminate?: boolean;
}

// ✅ FIXED: Define the label position type
type LabelPosition = 'inside' | 'outside' | 'right';

// ✅ FIXED: Helper function to safely get label styles
const getLabelStyles = (position: LabelPosition): string => {
    const labelStyles: Record<LabelPosition, string> = {
        inside: 'absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white tracking-wider drop-shadow-sm',
        outside: 'mt-1.5 text-xs font-medium text-foreground/80 tracking-wide',
        right: 'ml-3 text-xs font-semibold text-foreground/80 tracking-wide',
    };
    return labelStyles[position] || labelStyles.outside;
};

export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
    (
        {
            className,
            value = 0,
            max = 100,
            variant = 'default',
            size = 'default',
            showLabel = false,
            labelPosition = 'outside',
            labelFormat,
            animated = true,
            striped = false,
            glow = true,
            indeterminate = false,
            ...props
        },
        ref
    ) => {
        const [displayValue, setDisplayValue] = useState(0);
        const clampedValue = Math.min(Math.max(value, 0), max);
        const percentage = (clampedValue / max) * 100;

        // Smooth value animation trigger
        useEffect(() => {
            if (indeterminate) return;
            const timer = setTimeout(() => {
                setDisplayValue(clampedValue);
            }, 50);

            return () => clearTimeout(timer);
        }, [clampedValue, indeterminate]);

        // Glassmorphism Variant Colors & Gradients
        const variantStyles = {
            default: 'bg-gradient-to-r from-primary/80 via-primary to-primary-600/90 text-primary-foreground',
            success: 'bg-gradient-to-r from-emerald-500/90 via-emerald-400 to-teal-400/90 text-white',
            warning: 'bg-gradient-to-r from-amber-500/90 via-amber-400 to-orange-400/90 text-white',
            destructive: 'bg-gradient-to-r from-rose-600/90 via-destructive to-pink-500/90 text-white',
            premium: 'bg-gradient-to-r from-indigo-500/90 via-purple-500 to-pink-500/90 text-white',
        };

        // Glow effects mapped to variants
        const glowStyles = {
            default: 'shadow-[0_0_12px_rgba(59,130,246,0.4)]',
            success: 'shadow-[0_0_12px_rgba(16,185,129,0.4)]',
            warning: 'shadow-[0_0_12px_rgba(245,158,11,0.4)]',
            destructive: 'shadow-[0_0_12px_rgba(239,68,68,0.4)]',
            premium: 'shadow-[0_0_16px_rgba(168,85,247,0.5)]',
        };

        // Height sizing
        const sizeStyles = {
            sm: 'h-2',
            default: 'h-3.5',
            lg: 'h-5',
        };

        // Striped pattern styling
        const stripedStyles =
            striped && !indeterminate
                ? {
                    backgroundImage:
                        'linear-gradient(45deg, rgba(255,255,255,0.2) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.2) 75%, transparent 75%, transparent)',
                    backgroundSize: '1rem 1rem',
                }
                : {};

        // Label Formatter
        const defaultLabelFormat = (val: number, maxVal: number) => {
            return `${Math.round((val / maxVal) * 100)}%`;
        };

        const formatLabel = labelFormat || defaultLabelFormat;
        const label = formatLabel(clampedValue, max);

        // ✅ FIXED: Use the helper function to get label styles
        const labelStyle = getLabelStyles(labelPosition as LabelPosition);

        const renderLabel = () => {
            if (!showLabel) return null;
            return <div className={cn(labelStyle)}>{label}</div>;
        };

        const renderBar = () => {
            if (indeterminate) {
                return (
                    <div
                        className={cn(
                            'relative h-full rounded-full transition-all',
                            'animate-progress-indeterminate',
                            variantStyles[variant],
                            glow && glowStyles[variant]
                        )}
                        style={{
                            width: '40%',
                            ...stripedStyles,
                        }}
                    >
                        {/* Specular Sheen */}
                        <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/30 via-transparent to-transparent pointer-events-none" />
                    </div>
                );
            }

            return (
                <div
                    className={cn(
                        'relative h-full rounded-full transition-all duration-700 ease-out',
                        variantStyles[variant],
                        glow && glowStyles[variant],
                        striped && 'animate-progress-striped'
                    )}
                    style={{
                        width: `${percentage}%`,
                        ...stripedStyles,
                    }}
                >
                    {/* Top Glass Highlight / Specular Light Sheen */}
                    <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/35 via-transparent to-transparent pointer-events-none" />
                </div>
            );
        };

        return (
            <div
                ref={ref}
                className={cn(
                    'flex flex-col w-full',
                    labelPosition === 'right' && 'flex-row items-center',
                    className
                )}
                {...props}
            >
                {/* Glassmorphic Progress Track */}
                <div
                    className={cn(
                        'relative w-full overflow-hidden rounded-full p-0.5',
                        'bg-white/20 dark:bg-black/30',
                        'backdrop-blur-xl',
                        'border border-white/30 dark:border-white/10',
                        'shadow-[inset_0_1px_3px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)]',
                        sizeStyles[size]
                    )}
                    role="progressbar"
                    aria-valuenow={indeterminate ? undefined : clampedValue}
                    aria-valuemin={0}
                    aria-valuemax={max}
                >
                    {renderBar()}

                    {/* Inside Overlay Label */}
                    {labelPosition === 'inside' && showLabel && (
                        <div className={cn(getLabelStyles('inside'), 'pointer-events-none z-10')}>
                            {label}
                        </div>
                    )}
                </div>

                {/* External Label */}
                {labelPosition !== 'inside' && renderLabel()}
            </div>
        );
    }
);

Progress.displayName = 'Progress';

// =============================================
// 2. CIRCULAR GLASS PROGRESS COMPONENT
// =============================================

export interface CircularProgressProps extends React.HTMLAttributes<HTMLDivElement> {
    value?: number;
    max?: number;
    size?: number;
    strokeWidth?: number;
    variant?: 'default' | 'success' | 'warning' | 'destructive' | 'premium';
    showLabel?: boolean;
    labelFormat?: (value: number, max: number) => string;
    animated?: boolean;
    children?: React.ReactNode;
    glassBackdrop?: boolean;
}

export const CircularProgress = React.forwardRef<HTMLDivElement, CircularProgressProps>(
    (
        {
            className,
            value = 0,
            max = 100,
            size = 90,
            strokeWidth = 7,
            variant = 'default',
            showLabel = true,
            labelFormat,
            animated = true,
            children,
            glassBackdrop = true,
            ...props
        },
        ref
    ) => {
        const clampedValue = Math.min(Math.max(value, 0), max);
        const percentage = (clampedValue / max) * 100;
        const radius = (size - strokeWidth * 2) / 2;
        const circumference = radius * 2 * Math.PI;
        const strokeDashoffset = circumference - (percentage / 100) * circumference;

        // Unique gradient ID per instance
        const gradientId = React.useId();

        // Color definitions for SVG gradients
        const variantGradients: Record<string, { start: string; end: string }> = {
            default: { start: '#3b82f6', end: '#1d4ed8' },
            success: { start: '#10b981', end: '#059669' },
            warning: { start: '#f59e0b', end: '#d97706' },
            destructive: { start: '#ef4444', end: '#b91c1c' },
            premium: { start: '#8b5cf6', end: '#ec4899' },
        };

        const activeGradient = variantGradients[variant] || variantGradients.default;

        const defaultLabelFormat = (val: number, maxVal: number) => {
            return `${Math.round((val / maxVal) * 100)}%`;
        };

        const formatLabel = labelFormat || defaultLabelFormat;
        const label = formatLabel(clampedValue, max);

        return (
            <div
                ref={ref}
                className={cn(
                    'relative inline-flex items-center justify-center rounded-full p-2',
                    glassBackdrop && [
                        'bg-card/40 dark:bg-black/30',
                        'backdrop-blur-xl',
                        'border border-white/30 dark:border-white/10',
                        'shadow-lg shadow-black/5 dark:shadow-black/30',
                    ],
                    className
                )}
                style={{ width: size + 16, height: size + 16 }}
                {...props}
            >
                <svg
                    width={size}
                    height={size}
                    viewBox={`0 0 ${size} ${size}`}
                    className="transform -rotate-90 drop-shadow-md"
                >
                    <defs>
                        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor={activeGradient.start} />
                            <stop offset="100%" stopColor={activeGradient.end} />
                        </linearGradient>
                    </defs>

                    {/* Background Track Circle */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={strokeWidth}
                        className="text-white/20 dark:text-white/10"
                    />

                    {/* Glowing Animated Progress Circle */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke={`url(#${gradientId})`}
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                        className={cn(
                            animated && 'transition-all duration-700 ease-out'
                        )}
                        style={{
                            strokeDasharray: circumference,
                            strokeDashoffset: strokeDashoffset,
                        }}
                    />
                </svg>

                {/* Glass Center Pill / Label Display */}
                {showLabel && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        {children || (
                            <span className="text-xs font-bold text-foreground drop-shadow-sm tracking-tight">
                                {label}
                            </span>
                        )}
                    </div>
                )}
            </div>
        );
    }
);

CircularProgress.displayName = 'CircularProgress';

// =============================================
// 3. STEPS GLASS PROGRESS COMPONENT
// =============================================

export interface StepsProgressProps extends React.HTMLAttributes<HTMLDivElement> {
    steps: number;
    currentStep: number;
    variant?: 'default' | 'success' | 'warning' | 'destructive' | 'premium';
    size?: 'sm' | 'default' | 'lg';
    showLabels?: boolean;
    labels?: string[];
    onStepClick?: (step: number) => void;
}

export const StepsProgress = React.forwardRef<HTMLDivElement, StepsProgressProps>(
    (
        {
            className,
            steps,
            currentStep,
            variant = 'default',
            size = 'default',
            showLabels = false,
            labels = [],
            onStepClick,
            ...props
        },
        ref
    ) => {
        const clampedStep = Math.min(Math.max(currentStep, 0), steps);

        // Sizing Maps
        const circleSizes = {
            sm: 'w-7 h-7 text-xs',
            default: 'w-9 h-9 text-sm',
            lg: 'w-11 h-11 text-base',
        };

        const textSizes = {
            sm: 'text-[10px]',
            default: 'text-xs',
            lg: 'text-sm',
        };

        // Glass Active Pill Styles
        const variantGradients = {
            default: 'bg-gradient-to-br from-primary via-primary-600 to-primary-700 text-primary-foreground shadow-[0_0_12px_rgba(59,130,246,0.5)]',
            success: 'bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600 text-white shadow-[0_0_12px_rgba(16,185,129,0.5)]',
            warning: 'bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 text-white shadow-[0_0_12px_rgba(245,158,11,0.5)]',
            destructive: 'bg-gradient-to-br from-rose-500 via-destructive to-pink-700 text-white shadow-[0_0_12px_rgba(239,68,68,0.5)]',
            premium: 'bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-600 text-white shadow-[0_0_16px_rgba(168,85,247,0.5)]',
        };

        const lineColors = {
            default: 'bg-primary',
            success: 'bg-emerald-500',
            warning: 'bg-amber-500',
            destructive: 'bg-destructive',
            premium: 'bg-purple-500',
        };

        const handleStepClick = (index: number) => {
            if (onStepClick && index <= clampedStep) {
                onStepClick(index);
            }
        };

        return (
            <div ref={ref} className={cn('w-full', className)} {...props}>
                <div className="flex items-center justify-between">
                    {Array.from({ length: steps }).map((_, index) => {
                        const isCompleted = index < clampedStep;
                        const isActive = index === clampedStep;
                        const isClickable = index <= clampedStep && !!onStepClick;

                        return (
                            <React.Fragment key={index}>
                                {/* Step Circle & Label Wrapper */}
                                <div className="relative flex flex-col items-center">
                                    <button
                                        type="button"
                                        className={cn(
                                            'relative flex items-center justify-center rounded-full font-bold transition-all duration-300',
                                            'backdrop-blur-xl border',
                                            circleSizes[size],
                                            // State classes
                                            isCompleted || isActive
                                                ? [
                                                    variantGradients[variant],
                                                    'border-white/40 dark:border-white/20',
                                                ]
                                                : [
                                                    'bg-card/40 dark:bg-black/30 text-muted-foreground',
                                                    'border-white/30 dark:border-white/10',
                                                    'shadow-sm',
                                                ],
                                            // Hover and Click states
                                            isClickable && 'cursor-pointer hover:scale-105 active:scale-95',
                                            !isClickable && 'cursor-default',
                                            isActive && 'ring-4 ring-primary/20 scale-110 z-10'
                                        )}
                                        onClick={() => handleStepClick(index)}
                                        disabled={!isClickable}
                                        aria-label={`Step ${index + 1}`}
                                    >
                                        {/* Top Sheen */}
                                        {(isCompleted || isActive) && (
                                            <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/30 to-transparent pointer-events-none" />
                                        )}

                                        {isCompleted ? (
                                            <svg
                                                className="w-4 h-4 stroke-[3]"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                            </svg>
                                        ) : (
                                            <span>{index + 1}</span>
                                        )}
                                    </button>

                                    {/* Step Label */}
                                    {showLabels && labels[index] && (
                                        <span
                                            className={cn(
                                                'mt-2 text-center transition-colors duration-200',
                                                textSizes[size],
                                                isActive || isCompleted
                                                    ? 'font-semibold text-foreground'
                                                    : 'text-muted-foreground/80'
                                            )}
                                        >
                                            {labels[index]}
                                        </span>
                                    )}
                                </div>

                                {/* Glass Connector Track */}
                                {index < steps - 1 && (
                                    <div className="flex-1 mx-3 h-1.5 rounded-full overflow-hidden bg-card/30 dark:bg-black/30 backdrop-blur-md border border-white/20 dark:border-white/10 p-0.5">
                                        <div
                                            className={cn(
                                                'h-full rounded-full transition-all duration-500 ease-out',
                                                lineColors[variant]
                                            )}
                                            style={{
                                                width: index < clampedStep ? '100%' : '0%',
                                            }}
                                        />
                                    </div>
                                )}
                            </React.Fragment>
                        );
                    })}
                </div>
            </div>
        );
    }
);

StepsProgress.displayName = 'StepsProgress';

// =============================================
// 4. EXPORTS
// =============================================

export default Progress;