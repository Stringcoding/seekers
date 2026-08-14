#!/bin/bash

# Create academy folders
mkdir -p src/app/\(public\)/academy/courses
mkdir -p src/app/\(public\)/academy/assessments
mkdir -p src/app/\(public\)/academy/results
mkdir -p src/app/\(public\)/academy/practice
mkdir -p src/app/\(public\)/academy/certificates

# Create dashboard folders
mkdir -p src/app/\(dashboard\)/dashboard/academy/courses
mkdir -p src/app/\(dashboard\)/dashboard/academy/assessments
mkdir -p src/app/\(dashboard\)/dashboard/academy/results
mkdir -p src/app/\(dashboard\)/dashboard/academy/credentials

# Create admin folders
mkdir -p src/app/\(admin\)/admin/academy/courses
mkdir -p src/app/\(admin\)/admin/academy/modules
mkdir -p src/app/\(admin\)/admin/academy/lessons
mkdir -p src/app/\(admin\)/admin/academy/questions
mkdir -p src/app/\(admin\)/admin/academy/assessments
mkdir -p src/app/\(admin\)/admin/academy/attempts
mkdir -p src/app/\(admin\)/admin/academy/results

# Create API folders
mkdir -p src/app/api/academy/start-assessment
mkdir -p src/app/api/academy/submit-assessment
mkdir -p src/app/api/academy/get-assessment
mkdir -p src/app/api/academy/get-attempt
mkdir -p src/app/api/certificates/verify

# Create component folders
mkdir -p src/components/academy/assessment
mkdir -p src/components/academy/results
mkdir -p src/components/academy/course
mkdir -p src/components/academy/admin

# Create lib folders
mkdir -p src/lib/actions/academy
mkdir -p src/lib/hooks/academy

# Create types folders
mkdir -p src/types/academy

echo "✅ All Academy folders created successfully!"