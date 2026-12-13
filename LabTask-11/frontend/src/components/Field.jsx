import { useId } from 'react';

export default function Field({ label, error, hint, multiline = false, ...props }) {
  const id = useId();
  const Tag = multiline ? 'textarea' : 'input';
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <Tag id={id} aria-invalid={Boolean(error)} aria-describedby={`${id}-msg`} {...props} />
      <p id={`${id}-msg`} className="field__msg">
        {error || hint || ''}
      </p>
    </div>
  );
}
