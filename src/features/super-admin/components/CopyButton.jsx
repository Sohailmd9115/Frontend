import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function CopyButton({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard can be blocked on non-secure origins; the text stays selectable */
    }
  };

  return (
    <Button type="button" variant="secondary" onClick={copy}>
      {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
      {copied ? 'Copied' : label}
    </Button>
  );
}
