import {
  FileSearch, Phone, Video, Brain, Users, BarChart3,
  FileText, FileCheck, Star, UserCheck, Trophy,
  Zap, Clock, Scale, Target, TrendingUp, Layers,
  Languages, Link2, KeyRound, Crown, Building2, ClipboardList,
} from 'lucide-react';

// Replace with your real demo-booking link (Calendly, a form page, etc.).
export const BOOK_DEMO_HREF = 'https://mail.google.com/mail/?view=cm&to=ops@arahinfotech.net&su=HireIQ%20demo%20request';

export const NAV = [
  { label: 'Platform', href: '#platform' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Security', href: '#security' },
  { label: 'Why HireIQ', href: '#why-hireiq' },
  { label: 'Reports', href: '#reports' },
  { label: 'FAQ', href: '#faq' },
];

// Verify every figure below before publishing.
export const STATS = [
  { to: 10, suffix: '×', label: 'faster hiring' },
  { to: 80, suffix: '%', label: 'less manual screening' },
  { to: 4, label: 'languages on AI calls' },
  { to: 1000, suffix: 's', label: 'of candidates in parallel' },
];

// Short reassurances under the hero buttons.
export const HERO_POINTS = [
  { Icon: Languages, text: 'AI calls in 4 languages' },
  { Icon: Link2, text: 'No candidate accounts' },
  { Icon: UserCheck, text: 'Your team decides' },
];

export const PLATFORM = [
  { Icon: FileSearch, title: 'AI resume intelligence', text: 'Analyze resumes instantly and rank candidates on skills, experience, education, certifications and job fit.' },
  { Icon: Phone, title: 'AI voice screening', text: 'AI voice agents call every candidate, ask role-specific questions, capture responses and update profiles.' },
  { Icon: Video, title: 'AI video interviews', text: 'Structured live or AI-assisted interviews with standardized evaluation criteria for every applicant.' },
  { Icon: Brain, title: 'Predictive candidate scoring', text: 'Measure communication, technical ability, confidence, behavior and role compatibility with AI scoring.' },
  { Icon: Users, title: 'Smart candidate comparison', text: 'Compare shortlisted candidates using structured scorecards and hiring insights, not manual notes.' },
  { Icon: BarChart3, title: 'Recruitment analytics', text: 'Track funnels, recruiter productivity, interview performance and time-to-hire in real-time dashboards.' },
];

export const STEPS = [
  { Icon: FileText, title: 'Upload job description', text: 'Add your job details and requirements.' },
  { Icon: FileCheck, title: 'AI resume screening', text: 'AI scans and shortlists the most qualified candidates.' },
  { Icon: Phone, title: 'AI voice call', text: 'AI calls candidates and conducts initial screening.' },
  { Icon: Video, title: 'AI interview', text: 'AI conducts structured interviews.' },
  { Icon: Brain, title: 'AI evaluation', text: 'AI evaluates answers and analyzes candidate suitability.' },
  { Icon: Star, title: 'Candidate score', text: 'Candidates are scored based on skills and fit.' },
  { Icon: UserCheck, title: 'Recruiter review', text: 'Recruiters review AI insights and top candidates.' },
  { Icon: Trophy, title: 'Hire with confidence', text: 'Make the best hiring decision and extend offers faster.', highlight: true },
];

export const WHY = [
  { Icon: Zap, title: 'Hire 10× faster', text: 'Reduce recruitment cycles from weeks to days through intelligent automation.' },
  { Icon: Clock, title: 'Eliminate repetitive work', text: 'Spend less time screening resumes, scheduling interviews and making initial calls.' },
  { Icon: Scale, title: 'Fair and consistent hiring', text: 'Every candidate gets the same structured evaluation, which helps reduce bias.' },
  { Icon: Target, title: 'Better hiring decisions', text: 'AI-generated insights help you identify high-potential candidates with confidence.' },
  { Icon: TrendingUp, title: 'Scale without growing', text: 'Interview thousands of candidates in parallel without adding recruiters.' },
  { Icon: Layers, title: 'One unified platform', text: 'Sourcing, screening, interviews, evaluations and analytics in one place.' },
];

export const REPORT_ITEMS = [
  'Overall candidate score',
  'Communication analysis',
  'Technical assessment',
  'Behavioral insights',
  'Confidence evaluation',
  'Strengths and development areas',
  'AI hiring recommendation',
];

export const ASSESSMENT = {
  name: 'Priya Sharma',
  role: 'Sr. backend engineer',
  overall: 91,
  scores: [
    { label: 'Communication', value: 94 },
    { label: 'Technical', value: 90 },
    { label: 'Behavioral', value: 88 },
    { label: 'Cultural fit', value: 92 },
    { label: 'Confidence', value: 86 },
  ],
  strengths: 'System design, distributed systems, mentoring',
  develop: 'Front-end fluency, public speaking',
};

export const FAQ = [
  { q: 'How does HireIQ interview candidates?', a: 'AI voice agents run the initial screening call, and candidates then complete a structured AI interview from a secure link. Every candidate is evaluated against the same criteria you set for the job.' },
  { q: 'Do candidates need to create an account?', a: 'No. Each candidate receives a unique interview link by email. There is nothing to register or remember.' },
  { q: 'Who makes the final hiring decision?', a: 'Your team does. HireIQ gives a recommendation with scores and evidence, and a recruiter or administrator records the final decision.' },
  { q: 'Can I invite many candidates at once?', a: 'Yes. Upload a CSV or Excel file, review the preview, and send invitations in bulk. You can track every invitation and download a report of successes and errors.' },
  { q: 'Is our company data kept separate?', a: 'Yes. Each company’s data is isolated, and access is controlled by role: Master Admin, Super Admin and Admin.' },
  { q: 'How do we get started?', a: 'Book a live demo. After that, your organization’s administrator creates the accounts for your team.' },
];

// Roles shown in the Security section. Colors match the role themes in the design system.
export const ROLES = [
  { key: 'master', Icon: Crown, name: 'Master Admin', color: '#7c3aed', text: 'Manages companies, plans, subscriptions and the audit trail across the platform.' },
  { key: 'super', Icon: Building2, name: 'Super Admin', color: '#2563eb', text: 'Runs one company: admins, jobs, candidates, results and billing.' },
  { key: 'admin', Icon: ClipboardList, name: 'Admin', color: '#0f766e', text: 'Creates jobs and sends interviews to candidates, one by one or in bulk.' },
];

export const TRUST = [
  { Icon: Layers, title: 'Separate company data', text: 'Each company’s data is isolated from every other company.' },
  { Icon: KeyRound, title: 'Access by role', text: 'Master Admin, Super Admin and Admin each get their own portal.' },
  { Icon: Link2, title: 'One secure link per candidate', text: 'Candidates join from a unique emailed link. There is no account to create.' },
  { Icon: UserCheck, title: 'People make the call', text: 'HireIQ recommends with scores and evidence. Your team records the decision.' },
];
