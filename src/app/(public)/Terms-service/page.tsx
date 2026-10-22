import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ShieldAlert, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SITE_URL } from '@/lib/constants/site';

// =============================================
// SEO METADATA
// =============================================

export const metadata: Metadata = {
  title: 'Terms of Service | AI Seeker',
  description: 'Read the Terms of Service governing your use of AI Seeker, including account rules, acceptable use, AI features, and employment disclaimers.',
  alternates: {
    canonical: `${SITE_URL}/terms-of-service`,
  },
  robots: {
    index: true,
    follow: true,
  },
};

// =============================================
// CONTENT DATA
// =============================================

const SECTIONS = [
  {
    title: "1. Introduction and Acceptance",
    content: [
      "Welcome to AI Seeker.",
      "These Terms of Service (“Terms”) govern your access to and use of the AI Seeker website, platform, applications, tools, features, content, and related services.",
      "AI Seeker is an AI-powered employment and career development platform designed to help individuals discover employment opportunities, manage professional profiles, explore career resources, access educational content, and use technology-assisted tools for career development.",
      "The platform may also provide services for employers, recruiters, companies, and other organizations seeking to publish job opportunities or interact with potential candidates.",
      "These Terms establish the legal conditions governing your use of AI Seeker.",
      "By accessing, registering for, or using the platform, you agree to be bound by these Terms and any additional policies expressly incorporated into them, including our Privacy Policy and any applicable payment, subscription, or service-specific terms.",
      "If you do not agree to these Terms, you must not create an account or use the services covered by them.",
      "If you use AI Seeker on behalf of a company, employer, organization, or other legal entity, you represent that you have the authority to bind that entity to these Terms. In that situation, “you” and “your” may refer to both you and the entity you represent, as appropriate.",
      "Your use of AI Seeker remains subject to applicable laws and regulations.",
      "Nothing in these Terms is intended to exclude a right or protection that cannot lawfully be excluded under applicable law."
    ]
  },
  {
    title: "2. About AI Seeker",
    content: [
      "AI Seeker is an employment, career development, and technology platform.",
      "Depending on availability and your account type, the platform may provide: Job listings and employment discovery; User registration and account management; Professional profiles; Job bookmarking and saved-job functionality; Job applications and application-related features; Career recommendations; AI-powered career assistance; Educational resources and AI Seeker Academy; Course enrollment and learning progress tracking; Employer and company recruitment features; User notifications; Customer support and support ticket management; Other related career, educational, and employment services.",
      "The availability of individual features may change as AI Seeker develops.",
      "We may introduce new features, modify existing features, discontinue particular offerings, or establish additional conditions for specialized services, subject to applicable law and any contractual commitments already made to you.",
      "Unless expressly stated otherwise, access to a feature does not guarantee that the feature will remain available indefinitely."
    ]
  },
  {
    title: "3. Definitions",
    content: [
      "“AI Seeker,” “we,” “us,” or “our” means the legal entity responsible for operating the AI Seeker platform.",
      "“Platform” means the AI Seeker website, applications, systems, interfaces, databases, and related digital services.",
      "“User” means any individual or entity accessing or using AI Seeker.",
      "“Job Seeker” means a user who accesses the platform to discover employment opportunities, develop a professional profile, or pursue career-related activities.",
      "“Employer” means a company, recruiter, organization, or authorized representative using the platform to publish employment opportunities or engage with candidates.",
      "“Account” means a registered user account used to access features that require authentication.",
      "“User Content” means information, documents, text, images, CVs, resumes, messages, job listings, or other material submitted, uploaded, published, or transmitted by a user.",
      "“AI Features” means artificial intelligence-powered or automated tools made available through the platform.",
      "“Academy” means AI Seeker’s educational services, including courses, lessons, learning resources, and associated functionality, where available.",
      "“Third-Party Services” means external services, providers, websites, technologies, and integrations that are not owned or directly controlled by AI Seeker.",
      "“Paid Services” means any subscription, course, feature, or other service for which a fee is charged.",
      "“Applicable Law” means the laws and regulations governing the relevant service, activity, user, or transaction."
    ]
  },
  {
    title: "4. Eligibility and Age Requirements",
    content: [
      "You may use AI Seeker only if you are legally capable of entering into a binding agreement under applicable law.",
      "You must meet any minimum age requirement applicable to the service and your location.",
      "Where a service is intended for adults or requires users to meet a particular age threshold, you must satisfy that requirement before using it.",
      "If applicable law requires parental authorization, guardian involvement, or additional protections for a particular user or service, those requirements must be satisfied.",
      "You must not misrepresent your age, identity, qualifications, or legal eligibility.",
      "If we reasonably determine that an account does not satisfy applicable eligibility requirements, we may restrict or suspend access as permitted by law."
    ]
  },
  {
    title: "5. Account Registration",
    content: [
      "Certain AI Seeker features may require you to create an account.",
      "When registering, you agree to provide information that is accurate, current, and reasonably complete.",
      "You agree to update relevant information when it changes.",
      "You must not: Register using another person’s identity without authorization; Use false or misleading registration information; Impersonate an individual, company, recruiter, or organization; Create accounts for unlawful purposes; Misrepresent your qualifications or professional experience; Attempt to bypass registration or verification requirements; Use another person’s account without permission.",
      "You are responsible for ensuring that the information associated with your account is accurate to the best of your knowledge.",
      "We may request additional information where reasonably necessary to verify an account, investigate suspected abuse, or meet legal obligations.",
      "Registration does not guarantee approval for every feature or service."
    ]
  },
  {
    title: "6. Account Security",
    content: [
      "You are responsible for maintaining the confidentiality of your login credentials and protecting access to your account.",
      "You agree to take reasonable steps to prevent unauthorized access, including safeguarding passwords, authentication methods, and recovery information.",
      "You must notify AI Seeker promptly if you believe: Your account has been compromised; Someone has accessed your account without authorization; Your credentials have been exposed; Your account is being used fraudulently; A security vulnerability is affecting your account.",
      "You must not share your account credentials with unauthorized persons or knowingly allow another person to use your account in a way that violates these Terms.",
      "We may implement authentication controls, session management, verification procedures, and other security measures.",
      "We may temporarily restrict access where reasonably necessary to protect accounts, investigate suspicious activity, or respond to a security incident.",
      "Although we take reasonable steps to protect the platform, no digital service can guarantee absolute security."
    ]
  },
  {
    title: "7. Account Types and Permissions",
    content: [
      "AI Seeker may provide different account types, including job seeker, employer, company, and administrative accounts.",
      "Each account type may have different permissions and access rights.",
      "You may use only the functionality authorized for your account.",
      "You must not attempt to obtain administrative privileges, employer permissions, access to restricted resources, or other privileges that have not been legitimately granted to you.",
      "You must not exploit technical vulnerabilities or manipulate account permissions to obtain unauthorized access.",
      "Account roles and permissions may be changed where reasonably necessary for security, service administration, or legitimate operational purposes, subject to applicable law and contractual obligations.",
      "Access to an account role does not authorize unlawful use of the associated privileges."
    ]
  },
  {
    title: "8. Job Listings and Employment Opportunities",
    content: [
      "AI Seeker may display employment opportunities submitted by employers, recruiters, organizations, or other permitted sources.",
      "Job listings may contain information about: Job titles; Employers; Responsibilities; Required qualifications; Skills; Employment arrangements; Locations; Compensation, where provided; Application deadlines; Application instructions; Other employment-related details.",
      "AI Seeker aims to provide a useful environment for discovering opportunities, but we cannot guarantee that every listing is accurate, current, legitimate, available, or suitable for every user.",
      "Unless explicitly stated otherwise, job listings should not be interpreted as an endorsement or guarantee by AI Seeker.",
      "A listing appearing on the platform does not necessarily mean that AI Seeker has independently verified every statement made by the employer.",
      "Job seekers should exercise reasonable care when evaluating opportunities and communicating with prospective employers.",
      "Before accepting an offer, you should independently confirm relevant details, including the identity of the employer, the employment terms, compensation, location, and any requested payments."
    ]
  },
  {
    title: "9. No Guarantee of Employment",
    content: [
      "AI Seeker provides tools and services intended to support employment discovery and career development.",
      "However, AI Seeker does not guarantee: That you will obtain a job; That you will receive an interview; That an employer will respond to your application; That a job listing will remain available; That you will be selected for a position; That an employer will offer a particular salary; That an AI-generated recommendation will improve your employment prospects; That a course or learning resource will result in a particular career outcome.",
      "Hiring decisions are made by employers and other relevant decision-makers.",
      "Employment outcomes depend on numerous factors outside our control, including qualifications, experience, market conditions, employer requirements, competition, and individual circumstances.",
      "You remain responsible for your employment decisions and for verifying information that is important to you."
    ]
  },
  {
    title: "10. Obligations of Job Seekers",
    content: [
      "When using AI Seeker to pursue employment opportunities, you agree to: Provide truthful information about your identity and qualifications; Ensure that your CV, resume, and professional profile are not knowingly misleading; Apply only for opportunities you are legitimately interested in pursuing; Respect employers, recruiters, and other users; Avoid fraudulent or abusive application activity; Protect your own account credentials; Respect the confidentiality and intellectual property rights of others; Use the platform only for lawful purposes; Avoid submitting information that you are not authorized to disclose; Report suspicious listings or conduct where reasonably appropriate.",
      "You must not knowingly submit fabricated degrees, false employment histories, forged certificates, fraudulent references, or materially misleading professional claims.",
      "You remain responsible for the accuracy of the information you submit, including information generated or modified using AI tools."
    ]
  },
  {
    title: "11. Employer and Recruiter Obligations",
    content: [
      "Where AI Seeker provides employer or recruiter functionality, employers and recruiters agree to use the platform lawfully and responsibly.",
      "Employers and recruiters must: Provide accurate company and contact information; Publish genuine employment opportunities; Ensure that they are authorized to represent the relevant organization; Provide truthful descriptions of job responsibilities and requirements; Avoid deceptive compensation or employment claims; Respect applicable employment and anti-discrimination laws; Handle candidate information lawfully; Protect confidential information; Use candidate information only for legitimate, disclosed purposes; Comply with applicable data protection obligations; Avoid fraudulent recruitment practices; Honor applicable commitments made to candidates.",
      "Employers must not use AI Seeker to collect personal information under false pretenses, distribute fraudulent offers, or mislead candidates about employment conditions.",
      "Employers are responsible for their own hiring decisions, employment practices, and legal obligations.",
      "Where an employer receives candidate information through AI Seeker, that employer may act as an independent controller or equivalent responsible entity under applicable data protection law.",
      "AI Seeker’s responsibilities depend on the actual arrangement and the applicable law."
    ]
  },
  {
    title: "12. Fraudulent Jobs and Recruitment Scams",
    content: [
      "AI Seeker does not authorize users to use the platform for employment fraud, financial scams, identity theft, or other deceptive activities.",
      "Examples of prohibited conduct include: Publishing fake job vacancies; Impersonating legitimate companies; Requesting money under false employment pretenses; Advertising nonexistent employment opportunities; Requesting sensitive financial information without a legitimate and lawful basis; Using fake recruitment documents; Promising guaranteed employment in exchange for unauthorized fees; Misrepresenting an employer’s identity; Sending malicious links disguised as job applications; Using recruitment communications to facilitate fraud.",
      "AI Seeker may investigate suspicious listings, restrict access, remove content, or suspend accounts where reasonably necessary.",
      "Where appropriate and legally permitted, we may cooperate with relevant authorities or affected parties.",
      "If you encounter a suspicious listing or believe you have been targeted by a recruitment scam, contact AI Seeker through its official support channels.",
      "You should independently verify the legitimacy of an employer before providing sensitive information or making a payment."
    ]
  },
  {
    title: "13. Job Applications and Information Sharing",
    content: [
      "When you submit an application through AI Seeker, information necessary to facilitate that application may be shared with the relevant employer or recipient.",
      "The information shared depends on the application process and may include your professional profile, CV, cover letter, contact information, and other materials you choose to submit.",
      "By initiating an application, you authorize the disclosures reasonably necessary to carry out that application, subject to our Privacy Policy and applicable law.",
      "Submitting an application does not guarantee that an employer will review it, respond, or retain it for any particular period.",
      "Once an employer receives your information, that employer may process it under its own privacy practices and legal obligations.",
      "AI Seeker cannot guarantee that an independent employer will delete information from its own systems merely because you later delete your AI Seeker account.",
      "You should review application materials before submission and ensure that you are comfortable sharing them with the intended recipient."
    ]
  },
  {
    title: "14. AI-Powered Services",
    content: [
      "AI Seeker may provide AI-powered features to support career development, job discovery, professional writing, educational activities, or other platform functions.",
      "These features may use automated systems, machine-learning models, external AI providers, or other technologies.",
      "Your use of AI Features is subject to the following conditions.",
      "14.1 AI Outputs Are Informational — AI-generated outputs are provided to assist you. They may contain factual errors, incomplete information, misleading suggestions, outdated details, or inappropriate recommendations. You must independently review important outputs before relying on them. AI-generated content should not be treated as a guarantee of accuracy or as a substitute for professional judgment.",
      "14.2 No Guarantee of Results — AI Seeker does not guarantee that AI-generated CVs, cover letters, recommendations, interview preparation materials, or other outputs will improve your employment prospects or produce a particular result.",
      "14.3 Human Review — You are responsible for reviewing material generated by AI before using it in an application, professional communication, educational submission, or other consequential context. You must not knowingly submit fabricated qualifications, false references, or other materially deceptive information merely because an AI tool generated it.",
      "14.4 Permitted Use — You may use AI Features only for lawful purposes and in accordance with any applicable feature-specific rules. You must not use them to generate content intended to facilitate fraud, identity theft, unlawful discrimination, harassment, unauthorized access, or other prohibited activities.",
      "14.5 AI Providers and Data Processing — Some AI Features may rely on third-party technologies. Information submitted to those features may be processed by relevant providers as described in our Privacy Policy and any applicable feature-specific notice. You should not submit confidential information that is unnecessary for the task.",
      "14.6 Automated Decisions — AI Seeker does not represent that AI-generated recommendations constitute definitive hiring decisions. Where significant automated decisions are made through a feature, applicable legal requirements and safeguards must be respected. Employers remain responsible for ensuring that their own use of AI or automated recruitment systems complies with applicable law."
    ]
  },
  {
    title: "15. User Content",
    content: [
      "You may submit content to AI Seeker, including professional profiles, CVs, resumes, messages, application materials, course-related submissions, job listings, and support communications.",
      "You retain ownership of your User Content to the extent that you own it under applicable law.",
      "However, you grant AI Seeker the limited rights reasonably necessary to operate the services, as described below.",
      "15.1 License to Operate the Platform — By submitting User Content, you grant AI Seeker a non-exclusive, worldwide, royalty-free license to host, store, reproduce, process, transmit, display, and otherwise use that content solely to the extent reasonably necessary to: Provide the services you request; Display your profile or content according to your settings; Facilitate applications or other interactions you initiate; Provide customer support; Maintain and secure the platform; Investigate suspected abuse; Comply with applicable law. The license continues only for as long as reasonably necessary for the relevant purposes, subject to applicable retention requirements, backup arrangements, and other lawful grounds for continued processing. This license does not transfer ownership of your User Content to AI Seeker.",
      "15.2 Public and Shared Content — If you publish content or choose to make information available to employers or other users, the content may be accessible to those recipients according to the relevant feature’s design and your settings. You are responsible for reviewing the information you choose to publish or share. You should not assume that content voluntarily disclosed to other users will remain confidential.",
      "15.3 Your Representations — By submitting User Content, you represent that: You have the rights or authorization necessary to submit it; Your submission does not knowingly infringe another person’s rights; You are not violating a confidentiality obligation; Your content does not unlawfully disclose another person’s personal information; Your submission complies with applicable law and these Terms.",
      "15.4 Content Removal — We may remove, restrict, or disable access to content where reasonably necessary to address a violation of these Terms, comply with law, protect users, respond to a valid complaint, or maintain platform security. Where appropriate and legally permitted, we may provide notice and an opportunity to address the issue."
    ]
  },
  {
    title: "16. Prohibited Activities",
    content: [
      "You must not use AI Seeker to engage in unlawful, deceptive, abusive, or unauthorized activities.",
      "Prohibited activities include the following:",
      "16.1 Fraud and Misrepresentation — You must not: Impersonate another person or organization; Submit fraudulent employment credentials; Publish fake job listings; Misrepresent an employer or recruiter; Conduct financial or recruitment scams; Use fabricated information to deceive users.",
      "16.2 Unauthorized Access — You must not: Access accounts or systems without authorization; Attempt to bypass authentication; Escalate privileges unlawfully; Exploit vulnerabilities to access restricted information; Interfere with another user’s account; Circumvent access controls or security measures.",
      "16.3 Interference with Platform Operations — You must not: Introduce malicious software; Conduct denial-of-service attacks; Overload platform systems through abusive requests; Interfere with the operation of the website; Attempt to disrupt the availability of the services; Circumvent reasonable usage restrictions.",
      "16.4 Scraping and Automated Collection — You must not use bots, scrapers, crawlers, or other automated tools to collect information from AI Seeker in a manner that violates these Terms, applicable law, access restrictions, or the rights of users. This restriction does not prohibit authorized search-engine indexing, expressly permitted integrations, or activities otherwise authorized in writing by AI Seeker.",
      "16.5 Abuse and Harassment — You must not use AI Seeker to threaten, harass, stalk, intimidate, exploit, or unlawfully discriminate against another person.",
      "16.6 Privacy Violations — You must not collect, disclose, sell, or misuse another person’s personal information without an appropriate lawful basis or authorization.",
      "16.7 Intellectual Property Violations — You must not copy, distribute, modify, or exploit protected content without the rights or authorization required by law.",
      "16.8 Circumvention — You must not attempt to evade account restrictions, suspension measures, payment controls, verification requirements, or other legitimate safeguards.",
      "16.9 Unlawful Commercial Use — You must not use AI Seeker for prohibited commercial activities or use the platform in a manner that unlawfully competes with, exploits, or interferes with its services.",
      "16.10 Other Abusive Conduct — You must not use the platform in a way that materially harms other users, compromises security, violates applicable law, or undermines the legitimate operation of AI Seeker."
    ]
  },
  {
    title: "17. Intellectual Property Rights",
    content: [
      "AI Seeker and its licensors retain ownership of the platform and the intellectual property rights they own or lawfully control.",
      "These rights may include: Software and source code; Platform architecture; Branding and logos; Website design; Original written content; Graphics and visual assets; Proprietary tools; Platform-specific materials; Databases and compilations, to the extent protected by law; Other protected platform components.",
      "Except where expressly permitted by AI Seeker or applicable law, you may not reproduce, distribute, modify, reverse engineer, sell, sublicense, or commercially exploit protected platform materials.",
      "Nothing in these Terms transfers ownership of AI Seeker’s intellectual property to you.",
      "You receive a limited, revocable, non-exclusive, non-transferable license to access and use the platform for its intended purposes, subject to these Terms.",
      "This license does not authorize uses prohibited by law or uses that exceed the permissions expressly granted."
    ]
  },
  {
    title: "18. Third-Party Services",
    content: [
      "AI Seeker may integrate with or link to third-party services, including authentication providers, hosting providers, payment processors, AI providers, communication services, employers, and external learning resources.",
      "Third-party services may be governed by separate terms, privacy policies, service-level commitments, and technical limitations.",
      "Where you choose to use a third-party service, you may be required to accept that provider’s terms.",
      "AI Seeker does not control every aspect of an independent third-party service and cannot guarantee its uninterrupted availability, security, accuracy, or continued operation.",
      "Nothing in this section excludes responsibilities that AI Seeker has under applicable law or under a separate binding agreement."
    ]
  },
  {
    title: "19. AI Seeker Academy and Educational Services",
    content: [
      "Where AI Seeker Academy is available, users may access courses, lessons, educational materials, learning tools, and related services.",
      "19.1 Educational Purpose — Academy materials are intended to support learning and professional development. Unless explicitly stated otherwise, educational content is not a guarantee of employment, professional certification, licensing, or any specific financial or career outcome.",
      "19.2 Course Availability — Courses and lessons may be updated, revised, reorganized, or discontinued. Where a user has paid for a particular course or entitlement, any changes will remain subject to applicable consumer law and the terms applicable to that purchase.",
      "19.3 Course Completion — Where available, course progress and completion records may be maintained within the platform. A completion indicator or certificate does not automatically establish professional accreditation, government recognition, or authorization to practice a regulated profession. Any such status must be expressly confirmed.",
      "19.4 User Conduct — You must not distribute course materials unlawfully, share restricted course access without authorization, falsify completion records, or misuse educational features.",
      "19.5 Educational Content Ownership — Course content may be owned by AI Seeker, its licensors, instructors, or other rights holders. You may use the content for permitted personal learning purposes but must not reproduce, resell, or redistribute protected materials without authorization or a lawful exception."
    ]
  },
  {
    title: "20. Fees, Payments, and Paid Services",
    content: [
      "Certain AI Seeker services may be offered for a fee.",
      "Where fees apply, the relevant price, currency, billing frequency, payment conditions, and applicable restrictions should be disclosed before you complete the transaction.",
      "20.1 Pricing — Prices may vary according to the service, location, currency, applicable taxes, and any promotional offer. The price presented to you at checkout will govern the transaction, subject to applicable law and the terms displayed at the time of purchase.",
      "20.2 Payment Processing — Payments may be processed by third-party providers. You agree to provide accurate information necessary to complete an authorized transaction. You must not use stolen payment information, unauthorized payment methods, or fraudulent chargeback practices.",
      "20.3 Subscriptions — If recurring subscriptions are introduced, the applicable subscription terms should specify: The subscription price; The billing interval; Whether automatic renewal applies; The renewal date or method of calculation; The cancellation process; The effect of cancellation; Any applicable trial conditions. A recurring charge must be disclosed and authorized as required by applicable law.",
      "20.4 Failed Payments — If a payment fails, we or our payment provider may notify you and attempt to resolve the issue. Where permitted, access to the affected paid service may be restricted until the payment issue is resolved. Any restriction must remain subject to applicable consumer protection law and existing contractual obligations.",
      "20.5 Taxes — You may be responsible for taxes that applicable law requires you to pay in connection with a purchase, subject to any obligations imposed on AI Seeker or the relevant payment provider.",
      "20.6 Refunds — Refund eligibility will depend on the terms disclosed at the time of purchase, the nature of the service, and applicable law. Nothing in these Terms removes a refund, cancellation, or other consumer right that cannot lawfully be excluded. Where a specific refund policy applies, it should be made available before purchase.",
      "20.7 Payment Disputes — If you believe a charge is incorrect, contact AI Seeker or the relevant payment provider through the appropriate channel. We may investigate the transaction and request reasonable information to determine what occurred. This section does not prevent you from exercising any payment-dispute or consumer rights provided by law."
    ]
  },
  {
    title: "21. Service Availability and Modifications",
    content: [
      "AI Seeker aims to provide a reliable platform, but uninterrupted availability cannot be guaranteed.",
      "The platform may occasionally be unavailable because of: Scheduled maintenance; Software updates; Infrastructure failures; Third-party service disruptions; Network interruptions; Security incidents; Emergency maintenance; Events beyond our reasonable control.",
      "We may modify, improve, restrict, suspend, or discontinue particular features where reasonably necessary for operational, security, legal, or business reasons.",
      "Where a change materially affects a paid service or an existing contractual commitment, we will comply with applicable law and the relevant agreement.",
      "Nothing in this section authorizes AI Seeker to disregard mandatory consumer rights or other non-excludable obligations."
    ]
  },
  {
    title: "22. Privacy and Data Protection",
    content: [
      "Your use of AI Seeker is also governed by our Privacy Policy, available through the website.",
      "The Privacy Policy explains how personal information may be collected, used, stored, disclosed, retained, and protected.",
      "You agree to provide information in accordance with applicable law and these Terms.",
      "Where consent is required for a particular data-processing activity, we will seek that consent through an appropriate mechanism.",
      "Nothing in these Terms constitutes blanket consent to every form of personal information processing.",
      "If a provision of these Terms conflicts with a mandatory data protection requirement, the applicable legal requirement will take precedence to the extent necessary."
    ]
  },
  {
    title: "23. Confidential Information",
    content: [
      "Users may encounter confidential information through applications, employer communications, support interactions, or other platform activities.",
      "You agree not to access, use, disclose, or distribute confidential information without appropriate authorization.",
      "You must not upload another person’s confidential material unless you have the right to do so.",
      "Where an employer or another user provides information subject to a separate confidentiality agreement, that agreement may impose additional obligations.",
      "Nothing in this section creates a general guarantee that all information submitted to AI Seeker will remain secret from every recipient.",
      "Information voluntarily submitted to an employer, recruiter, or other recipient may be disclosed to that recipient as part of the relevant interaction."
    ]
  },
  {
    title: "24. Disclaimers",
    content: [
      "To the extent permitted by applicable law, AI Seeker provides the platform and its informational features on an “as available” basis.",
      "We make reasonable efforts to operate the platform responsibly, but we do not warrant that: Every feature will always be available; The platform will be free from all errors; Every job listing will be accurate; Every employer will be legitimate; Every user will behave appropriately; AI-generated information will be accurate or complete; Every recommendation will be suitable; The platform will satisfy every user’s individual expectations; A particular employment, educational, or financial outcome will occur.",
      "We do not guarantee that the platform will be uninterrupted, completely secure, or free from every harmful component.",
      "Where applicable law provides mandatory warranties or consumer protections, those protections remain in effect.",
      "Nothing in this section excludes liability for matters that cannot lawfully be excluded."
    ]
  },
  {
    title: "25. Limitation of Liability",
    content: [
      "To the extent permitted by applicable law, AI Seeker will not be liable for indirect, incidental, special, exemplary, or consequential losses arising from the use of the platform where such exclusions are legally enforceable.",
      "Examples may include certain losses of anticipated profit, opportunity, or business advantage.",
      "To the extent permitted by applicable law, AI Seeker will not be responsible for losses caused by: An employer’s independent hiring decision; A user’s inaccurate professional information; A third party’s fraudulent conduct; An employer’s independent processing of candidate information; A user’s reliance on unverified AI-generated content; An external service interruption; A user’s unauthorized disclosure of confidential information; Events beyond AI Seeker’s reasonable control.",
      "These examples do not automatically exclude responsibility where AI Seeker is legally accountable for the relevant conduct.",
      "Nothing in these Terms excludes or limits liability for fraud, fraudulent misrepresentation, deliberate misconduct, or other matters where exclusion is prohibited by law.",
      "Where applicable law permits a financial cap on liability, that cap must be established in a manner appropriate to the service, the transaction, and the user’s legal protections."
    ]
  },
  {
    title: "26. Indemnification",
    content: [
      "To the extent permitted by applicable law, you may be responsible for losses, claims, liabilities, and reasonable legal expenses arising from your unlawful conduct or material violation of these Terms.",
      "This may include claims resulting from: Fraudulent or deceptive content you submit; Your infringement of another person’s intellectual property rights; Your unlawful disclosure of another person’s personal information; Your misuse of the platform; Your unauthorized access to protected systems; Your material violation of applicable law.",
      "Any indemnification obligation applies only to the extent legally enforceable and attributable to the relevant user’s conduct.",
      "Nothing in this section requires you to indemnify AI Seeker for losses caused by AI Seeker’s own conduct where applicable law prohibits such a requirement."
    ]
  },
  {
    title: "27. Suspension and Termination",
    content: [
      "AI Seeker may restrict, suspend, or terminate an account where reasonably necessary and legally permitted.",
      "Potential grounds include: A material violation of these Terms; Suspected fraud or impersonation; Unauthorized access attempts; Abuse of other users; Publication of prohibited content; Security threats; Unlawful use of the platform; Failure to meet eligibility requirements; A valid legal requirement; Repeated abuse of platform services.",
      "Where appropriate and legally permitted, we may provide notice of the restriction and information about any available review process.",
      "We may take immediate action where reasonably necessary to address an urgent security threat, ongoing fraud, or another serious risk.",
      "We will exercise termination and suspension powers consistently with applicable law and any relevant contractual commitments.",
      "27.1 Voluntary Account Closure — You may request account closure through the available account functionality or by contacting the relevant support channel. Account closure may affect access to saved jobs, application history, learning progress, and other account-dependent features. The handling of personal information after account closure is governed by our Privacy Policy and applicable law.",
      "27.2 Effects of Termination — When an account is terminated, your authorization to access the affected services ends. Provisions that by their nature should continue after termination may survive, including applicable intellectual property provisions, lawful confidentiality obligations, accrued payment obligations, dispute provisions, and enforceable liability provisions. Termination does not automatically erase information already disclosed to independent third parties."
    ]
  },
  {
    title: "28. Reporting Violations and Complaints",
    content: [
      "If you believe a user, employer, listing, or other platform activity violates these Terms, you may report the matter through AI Seeker’s official support channels.",
      "Reports should contain enough information to enable a reasonable assessment.",
      "Where possible, include the relevant listing, account identifier, transaction reference, or other details needed to identify the issue.",
      "Do not submit unnecessary sensitive personal information when making a report.",
      "AI Seeker may review reports, request additional information, restrict content, or take other proportionate action where appropriate.",
      "We do not guarantee that every report will result in the action requested by the reporting person.",
      "Where required by law, we will provide applicable notice, review, or complaint-handling procedures."
    ]
  },
  {
    title: "29. Changes to These Terms",
    content: [
      "We may revise these Terms to reflect changes in our services, technology, business arrangements, or legal obligations.",
      "When we make changes, we will update the “Last Updated” date.",
      "Where required by law or an existing agreement, we will provide notice of material changes and obtain any necessary consent.",
      "Changes will take effect on the date stated in the updated Terms, subject to applicable law.",
      "If you do not agree with a revised version, you should discontinue use of the affected services and may close your account where appropriate.",
      "No amendment will retroactively remove a right that cannot lawfully be removed or override a binding contractual obligation."
    ]
  },
  {
    title: "30. Governing Law",
    content: [
      "These Terms are intended to be interpreted in accordance with the laws applicable to the AI Seeker operating entity and the relevant services, subject to mandatory legal protections.",
      "Proposed governing jurisdiction: Federal Republic of Nigeria.",
      "This proposed choice must be reviewed and confirmed by the legal entity operating AI Seeker before publication.",
      "A governing-law clause does not necessarily prevent courts or regulators in another jurisdiction from applying mandatory protections to users who are entitled to them."
    ]
  },
  {
    title: "31. Dispute Resolution",
    content: [
      "If you have a complaint or dispute concerning AI Seeker, we encourage you to contact us first so that we can attempt to resolve the matter informally.",
      "Where appropriate, the parties may consider negotiation, mediation, or another lawful dispute-resolution process.",
      "If a dispute cannot be resolved informally, it may be referred to a competent court or another legally authorized forum.",
      "Any contractual dispute-resolution requirement must comply with applicable law and must not unlawfully restrict consumer rights, access to courts, or rights to approach a competent regulator."
    ]
  },
  {
    title: "32. Force Majeure",
    content: [
      "To the extent permitted by law, AI Seeker will not be responsible for a failure or delay caused by circumstances beyond its reasonable control.",
      "Such circumstances may include natural disasters, widespread infrastructure failures, telecommunications outages, government actions, armed conflict, civil emergencies, or other comparable events.",
      "This section does not excuse obligations that remain enforceable under applicable law or permit AI Seeker to disregard mandatory consumer protections."
    ]
  },
  {
    title: "33. Severability",
    content: [
      "If a provision of these Terms is determined to be invalid, unlawful, or unenforceable, that provision will be limited or interpreted to the extent necessary to make it enforceable where legally permitted.",
      "If it cannot be made enforceable, it will be severed to the extent required.",
      "The remaining provisions will continue in effect, subject to applicable law."
    ]
  },
  {
    title: "34. No Waiver",
    content: [
      "A failure or delay by AI Seeker in exercising a right under these Terms does not automatically constitute a waiver of that right.",
      "Any waiver must be assessed according to the circumstances and applicable law."
    ]
  },
  {
    title: "35. Assignment",
    content: [
      "You may not transfer your rights or obligations under these Terms to another party where doing so would violate these Terms or applicable law.",
      "AI Seeker may transfer its rights and obligations as part of a lawful restructuring, merger, acquisition, or transfer of the relevant business, subject to applicable law and any required contractual or regulatory safeguards.",
      "Nothing in this section authorizes the unlawful transfer of personal information or the removal of mandatory user protections."
    ]
  },
  {
    title: "36. Entire Agreement",
    content: [
      "These Terms, together with the Privacy Policy and any applicable additional terms expressly incorporated into them, form the agreement governing your use of the relevant AI Seeker services.",
      "Where a separate agreement applies to a particular service or transaction, that agreement may supplement or modify these Terms to the extent expressly stated and legally permitted.",
      "Nothing in this section excludes mandatory rights or obligations imposed by applicable law."
    ]
  },
  {
    title: "37. Contact Information",
    content: [
      "If you have questions about these Terms, wish to report a violation, or need assistance with an account or service, contact AI Seeker through its official communication channels.",
      "Platform: AI Seeker",
      "Website: https://aiseeker.online",
      "Legal entity: [Insert full registered legal name.]",
      "Business address: [Insert registered business address.]",
      "General support email: [Insert official support email.]",
      "Legal notices email: [Insert official legal contact email, if available.]",
      "Please include sufficient information to help us identify your inquiry.",
      "Do not include passwords, authentication codes, or unnecessary sensitive personal information in legal or support communications."
    ]
  },
  {
    title: "38. Final Acknowledgment",
    content: [
      "By accessing or using AI Seeker, you acknowledge that you have had the opportunity to review these Terms.",
      "Where applicable law requires affirmative acceptance, you must provide that acceptance before using the relevant service.",
      "You agree to use AI Seeker lawfully, respect the rights of other users, protect your account, and comply with the conditions applicable to the services you access.",
      "AI Seeker aims to provide a responsible environment for career discovery, professional development, and employment-related technology.",
      "These Terms establish the rules governing that relationship, subject to applicable law and any rights that cannot lawfully be excluded."
    ]
  }
];

// =============================================
// PAGE COMPONENT
// =============================================

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header Hero */}
      <section className="border-b bg-muted/20 py-12 md:py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-primary mb-8 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to AI Seeker
          </Link>
          
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-primary/10 text-primary hidden sm:block shrink-0">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                Terms of Service
              </h1>
              <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-xs text-muted-foreground font-medium">
                <span>Effective Date: 21 October 2026</span>
                <span>Last Updated: 21 October 2026</span>
                <span>Version: 1.0</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="rounded-2xl border bg-card p-6 sm:p-10 shadow-sm space-y-12">
            
            {/* Document Classification */}
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 dark:text-amber-500 bg-amber-500/10 px-3 py-2 rounded-lg border border-amber-500/20">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              Document Classification: Legal — Terms of Service
            </div>

            {/* Render Sections */}
            {SECTIONS.map((section, idx) => (
              <div key={idx} className="space-y-4 scroll-mt-24" id={`section-${idx + 1}`}>
                <h2 className="text-lg sm:text-xl font-bold text-foreground tracking-tight border-b pb-2">
                  {section.title}
                </h2>
                <div className="space-y-4 text-sm sm:text-base leading-relaxed text-muted-foreground">
                  {section.content.map((paragraph, pIdx) => (
                    <p key={pIdx} className="break-words">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            ))}

            {/* Footer */}
            <div className="pt-8 border-t text-center space-y-4">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                End of Terms of Service
              </p>
              <p className="text-xs text-muted-foreground">
                © {new Date().getFullYear()} AI Seeker. All rights reserved.
              </p>
              <div className="flex justify-center pt-4">
                <Button asChild variant="outline" size="sm" className="text-xs">
                  <Link href="#top">Back to Top</Link>
                </Button>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
