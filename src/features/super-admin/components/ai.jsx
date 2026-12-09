import { titleCase } from '@/utils/formatters';
import { formatScore, formatUtcDateTime } from './time';
import { ProgressBar } from './ui';

const TONE = {
  STRONG_HIRE: 'bg-success-bg text-success-text',
  HIRE: 'bg-success-bg text-success-text',
  HOLD: 'bg-warning-bg text-warning-text',
  NO_HIRE: 'bg-error-bg text-error-text',
};

export function RecommendationBadge({ value }) {
  if (!value) return <span className="text-ink-soft">—</span>;
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${
        TONE[value] ?? 'bg-canvas text-ink-soft ring-1 ring-inset ring-line'
      }`}
    >
      {titleCase(value)}
    </span>
  );
}

function Chips({ items, tone = 'bg-canvas text-ink ring-1 ring-inset ring-line' }) {
  if (!items?.length) return <p className="text-sm text-ink-soft">None</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span key={item} className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${tone}`}>
          {item}
        </span>
      ))}
    </div>
  );
}

function Bullets({ items }) {
  if (!items?.length) return <p className="text-sm text-ink-soft">None</p>;
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-ink">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

const SECTION = 'mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft';

// One AI evaluation (interview evaluation or resume screening).
export function AiEvaluationView({ evaluation }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-[28px] font-bold text-ink">{formatScore(evaluation.overall_score)}</span>
        <span className="text-sm text-ink-soft">/ 100</span>
        <RecommendationBadge value={evaluation.recommendation} />
        <span className="text-xs text-ink-soft">
          {titleCase(evaluation.evaluation_type)} · {titleCase(evaluation.provider)}
          {evaluation.model_name ? ` · ${evaluation.model_name}` : ''}
        </span>
      </div>

      {evaluation.summary && <p className="text-sm text-ink">{evaluation.summary}</p>}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <p className={SECTION}>Strengths</p>
          <Bullets items={evaluation.strengths} />
        </div>
        <div>
          <p className={SECTION}>Weaknesses</p>
          <Bullets items={evaluation.weaknesses} />
        </div>
        <div>
          <p className={SECTION}>Matched skills</p>
          <Chips items={evaluation.skill_matches} tone="bg-success-bg text-success-text" />
        </div>
        <div>
          <p className={SECTION}>Missing skills</p>
          <Chips items={evaluation.missing_skills} tone="bg-warning-bg text-warning-text" />
        </div>
      </div>

      {evaluation.response_scores?.length > 0 && (
        <div>
          <p className={SECTION}>Per-answer scores</p>
          <div className="space-y-3">
            {evaluation.response_scores.map((r) => (
              <div key={r.question_index}>
                <ProgressBar
                  label={`Question ${r.question_index + 1}`}
                  value={r.score}
                  total={100}
                  valueText={formatScore(r.score)}
                />
                {r.evaluation_notes && <p className="mt-1 text-xs text-ink-soft">{r.evaluation_notes}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-xs text-ink-soft">
        {formatUtcDateTime(evaluation.created_at)} · {evaluation.credits_used ?? 0} credit(s) used
      </p>
    </div>
  );
}

// Shared inline error box.
export function InlineError({ children }) {
  if (!children) return null;
  return (
    <div role="alert" className="rounded-lg bg-error-bg px-3 py-2.5 text-sm text-error-text">
      {children}
    </div>
  );
}
