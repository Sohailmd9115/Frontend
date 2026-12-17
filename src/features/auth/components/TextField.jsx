import { forwardRef, useId } from 'react';
import { AlertCircle } from 'lucide-react';

// Labelled input used by every auth page. Styling comes from styles/hq-pages.css.
const TextField = forwardRef(function TextField({ label, error, rightSlot, ...props }, ref) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="hq-label">{label}</label>
      <div className="hq-input-wrap">
        <input
          ref={ref}
          id={id}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`hq-input ${rightSlot ? 'hq-input-pad' : ''}`}
          {...props}
        />
        {rightSlot && <div className="hq-input-slot">{rightSlot}</div>}
      </div>
      {error && (
        <p id={errorId} className="hq-field-error">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
});

export default TextField;
