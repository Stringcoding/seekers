import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Globe, Search } from 'lucide-react';

export default function CountryNotFound() {
    return (
        <div className="min-h-[70vh] flex items-center justify-center px-4">
            <div className="text-center max-w-md">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-muted text-4xl">
                    🌍
                </div>
                <h1 className="text-3xl font-black tracking-tight">Country Not Found</h1>
                <p className="mt-2 text-muted-foreground">
                    We could not find the country you are looking for. Please check the URL or browse all jobs.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                    <Link href="/jobs">
                        <Button variant="outline" className="w-full sm:w-auto">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Browse All Jobs
                        </Button>
                    </Link>
                    <Link href="/jobs/worldwide">
                        <Button className="w-full sm:w-auto">
                            <Globe className="mr-2 h-4 w-4" />
                            Worldwide Jobs
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}