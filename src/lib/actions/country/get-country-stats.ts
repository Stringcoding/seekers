'use server';

import { createClient } from '@/lib/supabase/server';
import { getCountryName, getCountryFlag } from '@/lib/utils/country';

// ============================================================
// TYPES
// ============================================================

export interface CountryStatsResult {
    countryCode: string;
    countryName: string;
    countryFlag: string;
    totalJobs: number;
    featuredJobs: number;
    remoteJobs: number;
    urgentJobs: number;
    totalCompanies: number;
    newToday: number;
    categoryCounts: {
        categoryId: string;
        categoryName: string;
        count: number;
    }[];
    companyCounts: {
        companyId: string;
        companyName: string;
        count: number;
    }[];
}

// ============================================================
// MAIN FUNCTION
// ============================================================

/**
 * Get country statistics from Supabase
 * Real-time data from jobs table
 * 
 * @param countryCode - Country code (e.g., 'NG')
 * @returns CountryStatsResult with real-time stats
 * 
 * @example
 * const stats = await getCountryStats('NG');
 * console.log(stats.totalJobs); // 47
 */
export async function getCountryStats(
    countryCode: string
): Promise<CountryStatsResult | null> {
    if (!countryCode) return null;

    const supabase = await createClient();

    try {
        // ============================================================
        // Get total jobs in this country + worldwide
        // ============================================================
        const { count: totalJobs } = await supabase
            .from('jobs')
            .select('*', { count: 'exact', head: true })
            .eq('is_active', true)
            .eq('status', 'published')
            .or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);

        // ============================================================
        // Get featured jobs
        // ============================================================
        const { count: featuredJobs } = await supabase
            .from('jobs')
            .select('*', { count: 'exact', head: true })
            .eq('is_active', true)
            .eq('status', 'published')
            .eq('is_featured', true)
            .or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);

        // ============================================================
        // Get remote jobs
        // ============================================================
        const { count: remoteJobs } = await supabase
            .from('jobs')
            .select('*', { count: 'exact', head: true })
            .eq('is_active', true)
            .eq('status', 'published')
            .eq('is_remote', true)
            .or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);

        // ============================================================
        // Get urgent jobs
        // ============================================================
        const { count: urgentJobs } = await supabase
            .from('jobs')
            .select('*', { count: 'exact', head: true })
            .eq('is_active', true)
            .eq('status', 'published')
            .eq('is_urgent', true)
            .or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);

        // ============================================================
        // Get companies with jobs in this country
        // ============================================================
        const { data: companyJobs } = await supabase
            .from('jobs')
            .select('company_id')
            .eq('is_active', true)
            .eq('status', 'published')
            .or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);

        const uniqueCompanyIds = new Set(
            companyJobs?.map((j) => j.company_id).filter(Boolean) || []
        );

        // ============================================================
        // Get new jobs today
        // ============================================================
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const { count: newToday } = await supabase
            .from('jobs')
            .select('*', { count: 'exact', head: true })
            .eq('is_active', true)
            .eq('status', 'published')
            .gte('posted_at', today.toISOString())
            .or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);

        // ============================================================
        // Get category counts for this country
        // ============================================================
        // Get active job IDs in this country
        const { data: activeJobs } = await supabase
            .from('jobs')
            .select('id')
            .eq('is_active', true)
            .eq('status', 'published')
            .or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);

        const activeJobIds = new Set(activeJobs?.map((j) => j.id) || []);

        // Get category mappings
        const { data: jobCategories } = await supabase
            .from('job_categories')
            .select('job_id, category_id')
            .in('job_id', Array.from(activeJobIds));

        // Get category names
        const { data: categories } = await supabase
            .from('categories')
            .select('id, name')
            .eq('is_active', true);

        const categoryMap: Record<string, string> = {};
        categories?.forEach((cat) => {
            categoryMap[cat.id] = cat.name;
        });

        // Count categories
        const categoryCounts: Record<string, number> = {};
        jobCategories?.forEach((item) => {
            if (activeJobIds.has(item.job_id)) {
                categoryCounts[item.category_id] =
                    (categoryCounts[item.category_id] || 0) + 1;
            }
        });

        const categoryStats = Object.entries(categoryCounts)
            .map(([id, count]) => ({
                categoryId: id,
                categoryName: categoryMap[id] || id,
                count,
            }))
            .sort((a, b) => b.count - a.count);

        // ============================================================
        // Get company counts for this country
        // ============================================================
        const companyStats = await Promise.all(
            Array.from(uniqueCompanyIds).map(async (companyId) => {
                const { count } = await supabase
                    .from('jobs')
                    .select('*', { count: 'exact', head: true })
                    .eq('company_id', companyId)
                    .eq('is_active', true)
                    .eq('status', 'published')
                    .or(`countries.cs.{${countryCode}},is_worldwide.eq.true`);

                // Get company name
                const { data: company } = await supabase
                    .from('companies')
                    .select('name')
                    .eq('id', companyId)
                    .single();

                return {
                    companyId,
                    companyName: company?.name || 'Unknown',
                    count: count || 0,
                };
            })
        );

        // ============================================================
        // Return results
        // ============================================================
        return {
            countryCode,
            countryName: getCountryName(countryCode) || countryCode,
            countryFlag: getCountryFlag(countryCode) || '🌍',
            totalJobs: totalJobs || 0,
            featuredJobs: featuredJobs || 0,
            remoteJobs: remoteJobs || 0,
            urgentJobs: urgentJobs || 0,
            totalCompanies: uniqueCompanyIds.size,
            newToday: newToday || 0,
            categoryCounts: categoryStats,
            companyCounts: companyStats.sort((a, b) => b.count - a.count),
        };
    } catch (error) {
        console.error('❌ Error fetching country stats:', error);
        return null;
    }
}

// ============================================================
// EXPORTS
// ============================================================

export default getCountryStats;