import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { apiErrorMessage } from '@/api/super-admin.api';
import { useGenerateQuestions, useJobs } from '@/api/super-admin.hooks';
import { Card, Select } from '../components/ui';
import { InlineError } from '../components/ai';

// NOTE: stand-in component. Adjust the request body / response shape to match POST /ai/generate-questions.
export default function GenerateQuestionsCard() {
  const [jobId, setJobId] = useState('');
  const [count, setCount] = useState(5);
  const [error, setError] = useState('');
  const [questions, setQuestions] = useState([]);
  const jobs = useJobs({ limit: 200 });
  const mutation = useGenerateQuestions();

  const submit = async (e) => {
    e.preventDefault();
    const n = Number(count);
    if (!jobId) return setError('Select a job.');
    if (!Number.isInteger(n) || n < 1 || n > 20) return setError('Number of questions must be a whole number from 1 to 20.');
    setError('');
    try {
      const res = await mutation.mutateAsync({ job_id: Number(jobId), num_questions: n });
      const data = res.data;
      setQuestions(Array.isArray(data) ? data : (data?.questions ?? []));
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <Card title="Generate interview questions">
      <form onSubmit={submit} noValidate className="space-y-4">
        <Select label="Job" value={jobId} onChange={(e) => setJobId(e.target.value)}>
          <option value="">Select a job</option>
          {(jobs.data?.data ?? []).map((j) => (
            <option key={j.id} value={j.id}>
              {j.title}
            </option>
          ))}
        </Select>
        <Input
          label="Number of questions"
          type="number"
          min="1"
          max="20"
          value={count}
          onChange={(e) => setCount(e.target.value)}
        />
        <InlineError>{error}</InlineError>
        <div className="flex justify-end">
          <Button type="submit" loading={mutation.isPending}>
            Generate
          </Button>
        </div>
      </form>

      {questions.length > 0 && (
        <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm text-ink">
          {questions.map((q, i) => (
            <li key={i}>{typeof q === 'string' ? q : (q.question_text ?? q.question ?? JSON.stringify(q))}</li>
          ))}
        </ol>
      )}
    </Card>
  );
}