import { titleCase } from '@/utils/formatters';
import { Card } from '../components/ui';
import { formatScore } from '../components/time';

// A history row may nest the report or keep its fields on the row itself.
export const reportOf = (row) => row?.data ?? row?.result ?? row?.analysis_result ?? row ?? {};

export function scoresOf(row) {
  const report = reportOf(row);
  const doc = report.document_analysis ?? report;
  return {
    ats: report.ats_details?.ats_score ?? doc.ats_score,
    relevance: report.relevance_details?.relevance_score ?? doc.relevance_score,
    jobTitle: report.jd_analysis?.job_title ?? row.job_title,
  };
}

const CHIP = {
  plain: 'bg-canvas text-ink ring-1 ring-inset ring-line',
  good: 'bg-success-bg text-success-text',
  gap: 'bg-warning-bg text-warning-text',
  brand: 'bg-primary-light text-primary',
};

// The API sends some entries as "name: X, description: Y, ..." strings. Split them into fields.
const FIELDS = /(?:^|, )(name|description|technologies|institution|degree|dates|start_date|end_date|gpa): /;
function parseEntry(item) {
  if (typeof item !== 'string') return item ?? {};
  const parts = item.split(FIELDS);
  if (parts.length < 3) return { name: item };
  const entry = {};
  for (let i = 1; i < parts.length; i += 2) entry[parts[i]] = parts[i + 1];
  return entry;
}

const toList = (value) =>
  Array.isArray(value)
    ? value
    : String(value ?? '')
        .replace(/[[\]'"]/g, '')
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);

function Chips({ title, items, tone = 'plain' }) {
  if (!items?.length) return null;
  return (
    <div>
      {title && <h4 className="mb-2 text-sm font-medium text-ink">{title}</h4>}
      <ul className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <li key={i} className={`rounded-full px-3 py-1 text-xs font-medium ${CHIP[tone]}`}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ScorePanel({ label, score, breakdown }) {
  const value = Math.min(100, Math.max(0, Number(score) || 0));
  const color = value >= 70 ? 'text-success-text' : value >= 40 ? 'text-warning-text' : 'text-error-text';
  return (
    <div className="flex flex-col items-center gap-5 rounded-card border border-line p-5 sm:flex-row">
      <div className="relative h-28 w-28 shrink-0">
        <svg viewBox="0 0 36 36" className={`h-full w-full -rotate-90 ${color}`} aria-hidden="true">
          <circle cx="18" cy="18" r="15.9" fill="none" stroke="currentColor" strokeWidth="3" opacity="0.15" />
          <circle cx="18" cy="18" r="15.9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" pathLength="100" strokeDasharray={`${value} 100`} />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-ink">
          {score == null ? '—' : formatScore(score)}
        </span>
      </div>
      <div className="w-full">
        <h3 className="mb-2 text-base font-semibold text-ink">{label}</h3>
        {Object.entries(breakdown ?? {}).map(([key, v]) => (
          <div key={key} className="flex justify-between gap-3 py-0.5 text-sm">
            <span className="text-ink-soft">{titleCase(key)}</span>
            <span className="font-medium text-ink">{v == null ? 'Not assessed' : formatScore(v)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Bullets({ title, items }) {
  if (!items?.length) return null;
  return (
    <div>
      <h4 className="mb-2 text-sm font-medium text-ink">{title}</h4>
      <ul className="list-disc space-y-1 pl-5 text-sm text-ink-soft">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export default function AnalysisReport({ row }) {
  const report = reportOf(row);
  const doc = report.document_analysis ?? report;
  const resume = report.resume_analysis ?? {};
  const jd = report.jd_analysis ?? {};
  const ats = report.ats_details ?? {};
  const relevance = report.relevance_details ?? {};
  const scores = scoresOf(row);
  const projects = (resume.projects ?? []).map(parseEntry);
  const education = (resume.education ?? []).map(parseEntry);

  return (
    <div className="mt-6 space-y-4">
      <Card title={scores.jobTitle ? `Analysis: ${scores.jobTitle}` : 'Analysis'}>
        <div className="grid gap-4 lg:grid-cols-2">
          <ScorePanel label="ATS score" score={scores.ats} breakdown={ats.score_breakdown} />
          <ScorePanel label="Relevance score" score={scores.relevance} breakdown={relevance.score_breakdown} />
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {[
            ['Resume summary', doc.resume_summary ?? resume.summary],
            ['Job summary', doc.jd_summary ?? jd.summary],
          ].map(
            ([label, text]) =>
              text && (
                <div key={label} className="border-l-4 border-primary pl-4">
                  <h3 className="mb-1 text-sm font-semibold text-ink">{label}</h3>
                  <p className="text-sm leading-6 text-ink-soft">{text}</p>
                </div>
              )
          )}
        </div>
      </Card>

      <Card title="Skills">
        <div className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <Chips title="Matched" tone="good" items={relevance.matched_skills ?? doc.matched_skills} />
            <Chips title="Missing" tone="gap" items={relevance.missing_skills ?? doc.missing_skills} />
          </div>
          <Chips title="Required by the job" tone="brand" items={jd.required_skills ?? doc.required_skills} />
          <Chips title="Preferred" items={jd.preferred_skills} />
          <Chips title="Candidate's technical skills" items={resume.technical_skills ?? doc.candidate_skills} />
          <Chips title="Candidate's soft skills" items={resume.soft_skills} />
        </div>
      </Card>

      {projects.length > 0 && (
        <Card title="Projects">
          <div className="grid gap-4 lg:grid-cols-2">
            {projects.map((p, i) => (
              <article key={i} className="space-y-3 rounded-lg bg-canvas p-4">
                <h3 className="text-sm font-semibold text-ink">{p.name}</h3>
                {p.description && <p className="text-sm leading-6 text-ink-soft">{p.description}</p>}
                <Chips tone="brand" items={toList(p.technologies)} />
              </article>
            ))}
          </div>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Background">
          <div className="space-y-5">
            {education.length > 0 && (
              <ul className="space-y-4 border-l-2 border-line pl-4">
                {education.map((e, i) => (
                  <li key={i} className="text-sm">
                    <p className="font-semibold text-ink">{e.degree ?? e.name}</p>
                    <p className="text-ink-soft">{e.institution}</p>
                    <p className="text-xs text-ink-soft">
                      {[e.dates ?? [e.start_date, e.end_date].filter(Boolean).join(' – '), e.gpa && `GPA ${e.gpa}`]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <Chips title="Previous roles" items={resume.previous_roles} />
            <Bullets title="Certifications" items={resume.certifications} />
          </div>
        </Card>
        <Card title="Job details">
          <div className="space-y-5">
            <Chips title="Qualifications" items={jd.qualifications} />
            <Bullets title="Responsibilities" items={jd.responsibilities} />
            <Bullets title="Missing resume sections" items={ats.missing_sections} />
            <Bullets title="Suggestions" items={ats.suggestions} />
          </div>
        </Card>
      </div>
    </div>
  );
}