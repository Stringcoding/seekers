'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Globe,
    MapPin,
    Check,
    ChevronRight,
    Search,
    X,
    Save,
    RefreshCw,
    AlertCircle,
    CheckCircle2,
    ArrowLeft,
    Loader2,
    Shield,
    Info,
    ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils/cn';
import { useCountry } from '@/providers/country-provider';
import { useAuth } from '@/providers/auth-provider';
import { setCountryPreference } from '@/lib/actions/country/set-country-preference';
import { getCountryName, getCountryFlag, getCountrySlug, formatCountryDisplay, searchCountries } from '@/lib/utils/country';
import { COUNTRIES, POPULAR_COUNTRY_CODES, WORLDWIDE_CODE, DEFAULT_COUNTRY } from '@/lib/constants/countries';
import { useToast } from '@/hooks/use-toast';

// ============================================================
// TYPES
// ============================================================

interface CountryWithSelection {
    code: string;
    name: string;
    flag: string;
    isSelected: boolean;
    isPopular: boolean;
}

// ============================================================
// COMPONENTS
// ============================================================

/**
 * Country Selection Card
 */
function CountryCard({
    country,
    isSelected,
    onSelect,
    disabled
}: {
    country: CountryWithSelection;
    isSelected: boolean;
    onSelect: (code: string) => void;
    disabled: boolean;
}) {
    return (
        <button
            onClick={() => onSelect(country.code)}
            disabled={disabled}
            className={cn(
                'relative flex flex-col items-center justify-center gap-2 rounded-2xl border-2 p-4 transition-all duration-200',
                'hover:border-primary/40 hover:shadow-md hover:shadow-primary/5',
                isSelected
                    ? 'border-primary bg-primary/5 shadow-sm shadow-primary/10'
                    : 'border-border/60 bg-card hover:bg-primary/5',
                disabled && 'opacity-60 cursor-not-allowed'
            )}
        >
            <span className="text-3xl">{country.flag}</span>
            <span className="text-sm font-bold text-center leading-tight">
                {country.name}
            </span>
            <span className="text-[10px] font-medium text-muted-foreground">
                {country.code}
            </span>
            {isSelected && (
                <div className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                    <Check className="h-3.5 w-3.5" />
                </div>
            )}
            {country.isPopular && !isSelected && (
                <Badge variant="outline" className="absolute -top-1.5 -right-1.5 text-[8px] font-black bg-amber-500/10 text-amber-600 border-amber-500/20 px-1.5 py-0.5">
                    POP
                </Badge>
            )}
        </button>
    );
}

/**
 * Detected Country Banner
 */
function DetectedCountryBanner({
    detectedCountry,
    detectedName,
    detectedFlag,
    onUseDetected,
    isUsingDetected,
    disabled
}: {
    detectedCountry: string;
    detectedName: string;
    detectedFlag: string;
    onUseDetected: () => void;
    isUsingDetected: boolean;
    disabled: boolean;
}) {
    return (
        <div className="rounded-2xl border border-primary/10 bg-primary/[0.035] p-4">
            <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-2xl">
                    {detectedFlag}
                </div>
                <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-foreground">
                        Detected: {detectedName} ({detectedCountry})
                    </p>
                    <p className="text-xs text-muted-foreground">
                        Based on your IP address location
                    </p>
                </div>
                <Button
                    variant={isUsingDetected ? "default" : "outline"}
                    size="sm"
                    onClick={onUseDetected}
                    disabled={disabled || isUsingDetected}
                    className="shrink-0 text-xs font-bold"
                >
                    {isUsingDetected ? (
                        <>
                            <Check className="mr-1.5 h-3.5 w-3.5" />
                            Using detected
                        </>
                    ) : (
                        <>
                            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                            Use detected
                        </>
                    )}
                </Button>
            </div>
        </div>
    );
}

/**
 * Worldwide Option Card
 */
function WorldwideCard({
    isSelected,
    onSelect,
    disabled
}: {
    isSelected: boolean;
    onSelect: () => void;
    disabled: boolean;
}) {
    return (
        <button
            onClick={onSelect}
            disabled={disabled}
            className={cn(
                'relative flex flex-col items-center justify-center gap-2 rounded-2xl border-2 p-4 transition-all duration-200',
                'hover:border-primary/40 hover:shadow-md hover:shadow-primary/5',
                isSelected
                    ? 'border-primary bg-primary/5 shadow-sm shadow-primary/10'
                    : 'border-border/60 bg-card hover:bg-primary/5',
                disabled && 'opacity-60 cursor-not-allowed'
            )}
        >
            <Globe className="h-10 w-10 text-primary" />
            <span className="text-sm font-bold">🌍 Worldwide</span>
            <span className="text-[10px] font-medium text-muted-foreground">
                No country restrictions
            </span>
            {isSelected && (
                <div className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                    <Check className="h-3.5 w-3.5" />
                </div>
            )}
        </button>
    );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function CountrySettingsPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { user, loading: authLoading } = useAuth();
    const {
        selectedCountry,
        selectedCountryName,
        selectedCountryFlag,
        isWorldwide,
        detectedCountry,
        detectedCountryName,
        detectedCountryFlag,
        setCountry,
        setWorldwide,
        resetToDetected,
        isLoading: countryLoading,
    } = useCountry();

    // ============================================================
    // STATE
    // ============================================================

    const [searchQuery, setSearchQuery] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [isChanged, setIsChanged] = useState(false);
    const [tempSelection, setTempSelection] = useState<{
        countryCode: string;
        isWorldwide: boolean;
    } | null>(null);

    // ============================================================
    // COMPUTED
    // ============================================================

    const isLoading = authLoading || countryLoading;

    // Get current selection
    const currentSelection = tempSelection || {
        countryCode: isWorldwide ? WORLDWIDE_CODE : selectedCountry,
        isWorldwide: isWorldwide,
    };

    const isUsingDetected =
        !currentSelection.isWorldwide &&
        currentSelection.countryCode === detectedCountry;

    // Filter countries
    const filteredCountries = searchQuery
        ? searchCountries(searchQuery)
        : COUNTRIES;

    // Build country list with selection state
    const countryList: CountryWithSelection[] = filteredCountries.map((country) => ({
        ...country,
        isSelected: !currentSelection.isWorldwide && currentSelection.countryCode === country.code,
        isPopular: POPULAR_COUNTRY_CODES.includes(country.code),
    }));

    // Popular countries
    const popularCountries = countryList.filter((c) => c.isPopular);

    // Other countries (non-popular)
    const otherCountries = countryList.filter((c) => !c.isPopular);

    // ============================================================
    // HANDLERS
    // ============================================================

    const handleSelectCountry = useCallback((code: string) => {
        setTempSelection({
            countryCode: code,
            isWorldwide: false,
        });
        setIsChanged(true);
    }, []);

    const handleSelectWorldwide = useCallback(() => {
        setTempSelection({
            countryCode: WORLDWIDE_CODE,
            isWorldwide: true,
        });
        setIsChanged(true);
    }, []);

    const handleUseDetected = useCallback(() => {
        setTempSelection({
            countryCode: detectedCountry,
            isWorldwide: false,
        });
        setIsChanged(true);
    }, [detectedCountry]);

    const handleReset = useCallback(() => {
        setTempSelection(null);
        setSearchQuery('');
        setIsChanged(false);
    }, []);

    const handleSave = useCallback(async () => {
        if (!isChanged || !tempSelection) return;

        setIsSaving(true);

        try {
            const { countryCode, isWorldwide: tempIsWorldwide } = tempSelection;

            if (tempIsWorldwide) {
                await setWorldwide();
                toast({
                    title: 'Worldwide mode enabled',
                    description: 'You\'ll now see jobs available globally.',
                    variant: 'default',
                });
            } else {
                await setCountry(countryCode);
                const name = getCountryName(countryCode) || countryCode;
                const flag = getCountryFlag(countryCode) || '🌍';
                toast({
                    title: 'Country updated',
                    description: `You're now browsing jobs for ${flag} ${name}.`,
                    variant: 'default',
                });
            }

            setIsChanged(false);
            setTempSelection(null);

            // Refresh the page to update job listings
            router.refresh();
        } catch (error) {
            console.error('❌ Error saving country preference:', error);
            toast({
                title: 'Error',
                description: 'Failed to save your country preference. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsSaving(false);
        }
    }, [isChanged, tempSelection, setCountry, setWorldwide, toast, router]);

    // ============================================================
    // EFFECTS
    // ============================================================

    // Initialize temp selection from current context
    useEffect(() => {
        if (!tempSelection && !isLoading) {
            setTempSelection({
                countryCode: isWorldwide ? WORLDWIDE_CODE : selectedCountry,
                isWorldwide: isWorldwide,
            });
        }
    }, [selectedCountry, isWorldwide, isLoading, tempSelection]);

    // ============================================================
    // RENDER
    // ============================================================

    return (
        <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <h1 className="text-2xl font-black tracking-tight">Country Settings</h1>
                        <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px] font-bold">
                            Preferences
                        </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Choose which country's jobs you want to see. We'll show you opportunities you can actually apply for.
                    </p>
                </div>
                <Link
                    href="/dashboard/settings"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-muted-foreground hover:text-foreground transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Settings
                </Link>
            </div>

            {/* Loading State */}
            {isLoading && (
                <div className="flex items-center justify-center py-16">
                    <div className="text-center">
                        <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                        <p className="mt-3 text-sm text-muted-foreground">Loading your preferences...</p>
                    </div>
                </div>
            )}

            {/* Main Content */}
            {!isLoading && (
                <div className="space-y-6">
                    {/* Detected Country Banner */}
                    <DetectedCountryBanner
                        detectedCountry={detectedCountry}
                        detectedName={detectedCountryName}
                        detectedFlag={detectedCountryFlag}
                        onUseDetected={handleUseDetected}
                        isUsingDetected={isUsingDetected}
                        disabled={isSaving}
                    />

                    {/* Current Selection Display */}
                    <div className="rounded-2xl border border-border/60 bg-card p-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-2xl">
                                    {currentSelection.isWorldwide ? '🌍' : getCountryFlag(currentSelection.countryCode) || '🌍'}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-foreground">
                                        {currentSelection.isWorldwide
                                            ? 'Worldwide'
                                            : getCountryName(currentSelection.countryCode) || currentSelection.countryCode}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {currentSelection.isWorldwide
                                            ? 'Showing jobs available globally'
                                            : `Showing jobs eligible in ${getCountryName(currentSelection.countryCode) || currentSelection.countryCode}`}
                                    </p>
                                </div>
                            </div>
                            {isChanged && (
                                <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20">
                                    <AlertCircle className="h-3 w-3 mr-1" />
                                    Unsaved
                                </Badge>
                            )}
                        </div>
                    </div>

                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="text"
                            placeholder="Search countries..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 pr-9 h-11 rounded-xl border-border/60 bg-background text-sm font-medium focus:border-primary"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    {/* Worldwide Option */}
                    <div className="space-y-2">
                        <h3 className="text-sm font-black uppercase tracking-wider text-muted-foreground">
                            Browsing Mode
                        </h3>
                        <div className="max-w-[200px]">
                            <WorldwideCard
                                isSelected={currentSelection.isWorldwide}
                                onSelect={handleSelectWorldwide}
                                disabled={isSaving}
                            />
                        </div>
                    </div>

                    {/* Popular Countries */}
                    {popularCountries.length > 0 && !searchQuery && (
                        <div className="space-y-3">
                            <h3 className="text-sm font-black uppercase tracking-wider text-muted-foreground">
                                Popular Countries
                            </h3>
                            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
                                {popularCountries.map((country) => (
                                    <CountryCard
                                        key={country.code}
                                        country={country}
                                        isSelected={country.isSelected}
                                        onSelect={handleSelectCountry}
                                        disabled={isSaving}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* All Countries */}
                    {otherCountries.length > 0 && (
                        <div className="space-y-3">
                            <h3 className="text-sm font-black uppercase tracking-wider text-muted-foreground">
                                {searchQuery ? 'Search Results' : 'All Countries'}
                                <span className="ml-2 text-xs font-bold text-muted-foreground">
                                    ({otherCountries.length})
                                </span>
                            </h3>
                            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
                                {otherCountries.map((country) => (
                                    <CountryCard
                                        key={country.code}
                                        country={country}
                                        isSelected={country.isSelected}
                                        onSelect={handleSelectCountry}
                                        disabled={isSaving}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* No Results */}
                    {countryList.length === 0 && (
                        <div className="rounded-2xl border border-border/60 bg-card p-8 text-center">
                            <Search className="mx-auto h-8 w-8 text-muted-foreground" />
                            <h3 className="mt-3 text-sm font-black">No countries found</h3>
                            <p className="text-xs text-muted-foreground">
                                Try adjusting your search query
                            </p>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-3 border-t border-border/50 pt-6 sm:flex-row sm:justify-between">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Shield className="h-4 w-4 text-primary" />
                            <span>Your preference is saved securely</span>
                        </div>
                        <div className="flex gap-3">
                            <Button
                                variant="outline"
                                onClick={handleReset}
                                disabled={!isChanged || isSaving}
                                className="font-bold"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleSave}
                                disabled={!isChanged || isSaving}
                                className="font-bold shadow-md shadow-primary/20"
                            >
                                {isSaving ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save className="mr-2 h-4 w-4" />
                                        Save Preferences
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>

                    {/* Info Note */}
                    <div className="rounded-2xl border border-blue-500/10 bg-blue-500/[0.04] p-4">
                        <div className="flex items-start gap-3">
                            <Info className="h-5 w-5 shrink-0 text-blue-500 mt-0.5" />
                            <div>
                                <p className="text-sm font-bold text-foreground">How country selection works</p>
                                <ul className="mt-1 space-y-1 text-xs text-muted-foreground">
                                    <li>• We'll show jobs that are <span className="font-bold text-foreground">eligible</span> in your selected country</li>
                                    <li>• <span className="font-bold text-foreground">Worldwide</span> jobs are always shown regardless of your selection</li>
                                    <li>• You can change your selection anytime in your settings</li>
                                    <li>• Your preference is saved to your profile and synced across devices</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}