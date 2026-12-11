// Form state, validation and request building for the AI interview question tools.
// The rules mirror the AI Engine's: it only answers a generic "value_error" when one is broken.

export const DIFFICULTIES = ['easy', 'medium', 'hard'];
export const MODES = [
  ['ai', 'AI only'],
  ['manual', 'Recruiter questions only'],
  ['hybrid', 'AI + recruiter questions'],
];
export const DIFFICULTY_MODES = [
  ['manual', 'Set the exact mix'],
  ['automatic', 'Automatic'],
  ['hybrid', 'Minimums, AI fills the rest'],
];

let seq = 0;
const uid = () => `row${++seq}`;

export const newQuestion = () => ({ id: uid(), question: '', difficulty: 'medium' });
export const newDomain = () => ({
  id: uid(), domain_name: '', total_questions: '3', difficulty_mode: 'manual',
  easy: '1', medium: '1', hard: '1', focus_skills: '', mandatory: [],
});
export const emptyForm = () => ({
  resume_summary: '', generation_mode: 'ai', domains: [newDomain()], personalised: [],
  focus_skills: '', include_reference_answers: true,
});

// ----- Filling the setup from a job -----
// Jobs have no separate skills field, so skills are picked out of the requirements text
// (or the description when there are no requirements). It is a best guess; the recruiter can edit it.
const FILLER = /\b(\d+\+?\s*(years?|yrs?)(\s+of)?|experience[d]?|knowledge|understanding|proficien(cy|t)|familiar(ity)?|strong|good|solid|excellent|hands-on|working|ability|skills?|expertise|with|in|of|using|the|a|an|plus|preferred|required)\b/gi;
const NOT_SKILLS = /degree|bachelor|master|diploma|salary|benefits|location|remote|on-?site|full-?time|part-?time|communication|teamwork|interpersonal/i;

export function skillsFromJob(job) {
  const text = (job?.requirements?.trim() || job?.description?.trim() || '').slice(0, 4000);
  const seen = new Set();
  const skills = [];
  for (const part of text.split(/[\n\r;,•·*|/]|\s[-–]\s|\s(?:and|or)\s/i)) {
    const skill = part
      .replace(/^[\s\-–•*]+|^\d+[.)]\s+/, '')
      .replace(FILLER, ' ')
      .replace(/\s+/g, ' ')
      .replace(/^[\s.:()]+|[\s.:()]+$/g, '');
    const key = skill.toLowerCase();
    if (skill.length < 2 || skill.length > 30 || skill.split(' ').length > 3) continue;
    if (NOT_SKILLS.test(skill) || seen.has(key)) continue;
    seen.add(key);
    skills.push(skill);
    if (skills.length === 8) break;
  }
  return skills;
}

// Up to three domains from the job's top skills, three questions each, with difficulty left to the AI.
// With no usable skills there is one domain named after the job.
export function domainsFromJob(job) {
  const skills = skillsFromJob(job).slice(0, 3);
  const names = skills.length ? skills : [job?.title?.trim() || 'General'];
  return names.map((name) => ({
    ...newDomain(),
    domain_name: name.slice(0, 150),
    total_questions: skills.length ? '3' : '5',
    difficulty_mode: 'automatic',
    focus_skills: skills.length ? name : '',
  }));
}

const list = (text) => text.split(',').map((s) => s.trim()).filter(Boolean);
const filled = (rows) => rows.filter((r) => r.question.trim());
const count = (v) => Number(v);
const isCount = (v, min, max) => Number.isInteger(count(v)) && count(v) >= min && count(v) <= max;

export function totals(form) {
  const domainTotal = form.domains.reduce((n, d) => n + (Number(d.total_questions) || 0), 0);
  return domainTotal + filled(form.personalised).length;
}

// Returns a list of plain-language problems (empty when the form is valid).
export function validate(form) {
  const problems = [];
  if (!form.resume_summary.trim()) problems.push('Add a resume summary for the candidate.');
  if (form.resume_summary.length > 12000) problems.push('The resume summary is longer than 12000 characters.');
  if (!form.domains.length) problems.push('Add at least one domain.');

  const names = new Set();
  let ai = 0;
  let recruiter = filled(form.personalised).length;

  form.domains.forEach((d, i) => {
    const label = d.domain_name.trim() || `Domain ${i + 1}`;
    const name = d.domain_name.trim().toLowerCase();
    if (!name || name.length > 150) problems.push(`${label}: enter a name up to 150 characters.`);
    else if (names.has(name)) problems.push(`${label}: domain names must be unique.`);
    names.add(name);

    if (!isCount(d.total_questions, 1, 50)) return problems.push(`${label}: questions must be a whole number from 1 to 50.`);
    const total = count(d.total_questions);
    const mandatory = filled(d.mandatory);
    if (mandatory.some((q) => q.question.trim().length > 5000))
      problems.push(`${label}: a question is longer than 5000 characters.`);
    if (mandatory.length > total) problems.push(`${label}: more recruiter questions than the domain total.`);
    ai += Math.max(total - mandatory.length, 0);
    recruiter += mandatory.length;

    if (d.difficulty_mode !== 'automatic') {
      if (!DIFFICULTIES.every((k) => isCount(d[k], 0, 50)))
        return problems.push(`${label}: difficulty counts must be whole numbers from 0 to 50.`);
      const sum = DIFFICULTIES.reduce((n, k) => n + count(d[k]), 0);
      if (d.difficulty_mode === 'manual' && sum !== total)
        problems.push(`${label}: easy + medium + hard must equal ${total}.`);
      if (d.difficulty_mode === 'hybrid' && (sum < 1 || sum > total))
        problems.push(`${label}: minimum counts must add up to between 1 and ${total}.`);
      if (d.difficulty_mode === 'manual') {
        DIFFICULTIES.forEach((k) => {
          if (mandatory.filter((q) => q.difficulty === k).length > count(d[k]))
            problems.push(`${label}: more ${k} recruiter questions than the ${k} count.`);
        });
      }
    }
  });

  const total = totals(form);
  if (total < 1 || total > 50) problems.push('The interview must have between 1 and 50 questions in total.');
  if (form.personalised.some((q) => q.question.trim().length > 5000))
    problems.push('A personalised question is longer than 5000 characters.');

  if (form.generation_mode === 'ai' && recruiter > 0)
    problems.push('AI only cannot include your own questions. Remove them or change the mode.');
  if (form.generation_mode === 'manual' && ai > 0)
    problems.push('Recruiter-only needs every question written by you. Add the missing ones or change the mode.');
  if (form.generation_mode === 'hybrid' && (ai < 1 || recruiter < 1))
    problems.push('AI + recruiter needs at least one AI question and one of your own.');
  return problems;
}

// Body for /generate and /difficulty. The backend adds the job and candidate details itself.
export function buildRequest(form) {
  const domains = form.domains.map((d) => ({
    domain_name: d.domain_name.trim(),
    total_questions: count(d.total_questions),
    difficulty_mode: d.difficulty_mode,
    // Automatic mode must not send a fixed mix.
    ...(d.difficulty_mode !== 'automatic' && {
      difficulty_distribution: { easy: count(d.easy), medium: count(d.medium), hard: count(d.hard) },
    }),
    focus_skills: list(d.focus_skills),
    mandatory_questions: filled(d.mandatory).map((q) => ({
      question: q.question.trim(), difficulty: q.difficulty, category: 'technical',
    })),
  }));

  return {
    resume_summary: form.resume_summary.trim(),
    total_questions: totals(form),
    generation_mode: form.generation_mode,
    domains,
    personalised_questions: filled(form.personalised).map((q) => ({
      question: q.question.trim(), difficulty: q.difficulty, category: 'personalised',
      required: true, include_in_interview: true,
    })),
    preferences: {
      focus_skills: list(form.focus_skills),
      language: 'en',
      include_reference_answers: form.include_reference_answers,
      include_follow_up_questions: false,
    },
  };
}