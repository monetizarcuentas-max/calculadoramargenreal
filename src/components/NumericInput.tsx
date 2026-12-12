import { useEffect, useRef, useState } from 'react';

interface NumericInputProps {
  id: string;
  value: number;
  onChange: (val: number) => void;
  max?: number;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}

function formatForInput(val: number): string {
  if (!Number.isFinite(val)) return '0';
  return String(val);
}

function sanitizeDecimalInput(raw: string): string {
  // Replace comma with dot for Spanish keyboards
  let cleaned = raw.replace(/,/g, '.').replace(/[^\d.]/g, '');

  // Allow only a single decimal point
  const firstDot = cleaned.indexOf('.');
  if (firstDot !== -1) {
    cleaned =
      cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, '');
  }

  // If user starts with ".", turn into "0."
  if (cleaned === '.') {
    return '0.';
  }

  // Strip redundant leading zeros before digits (e.g. "05" -> "5"), keep "0." or single "0"
  if (cleaned.length > 1 && cleaned.startsWith('0') && cleaned[1] !== '.') {
    cleaned = cleaned.replace(/^0+/, '') || '0';
  }

  return cleaned;
}

export function NumericInput({
  id,
  value,
  onChange,
  max,
  placeholder = '0',
  className = '',
  ariaLabel,
}: NumericInputProps) {
  const [text, setText] = useState<string>(() => formatForInput(value));
  const isFocusedRef = useRef(false);
  const lastEmittedRef = useRef<number>(value);

  useEffect(() => {
    if (value !== lastEmittedRef.current) {
      lastEmittedRef.current = value;
      setText(formatForInput(value));
    } else if (!isFocusedRef.current && text !== '' && parseFloat(text) !== value) {
      setText(formatForInput(value));
    }
  }, [value, text]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const nextText = sanitizeDecimalInput(e.target.value);
    setText(nextText);

    if (nextText === '' || nextText === '0.') {
      const nextNum = 0;
      lastEmittedRef.current = nextNum;
      onChange(nextNum);
      return;
    }

    const parsed = parseFloat(nextText);
    if (Number.isFinite(parsed)) {
      const clamped = max !== undefined ? Math.min(max, Math.max(0, parsed)) : Math.max(0, parsed);
      if (clamped !== parsed) {
        setText(String(clamped));
      }
      lastEmittedRef.current = clamped;
      onChange(clamped);
    }
  }

  function handleFocus() {
    isFocusedRef.current = true;
  }

  function handleBlur() {
    isFocusedRef.current = false;
    if (text === '' || text === '0.') {
      setText('');
      lastEmittedRef.current = 0;
      onChange(0);
      return;
    }
    const parsed = parseFloat(text);
    if (Number.isFinite(parsed)) {
      const cleanNum = max !== undefined ? Math.min(max, Math.max(0, parsed)) : Math.max(0, parsed);
      setText(String(cleanNum));
      lastEmittedRef.current = cleanNum;
      onChange(cleanNum);
    }
  }

  return (
    <input
      id={id}
      type="text"
      inputMode="decimal"
      aria-label={ariaLabel}
      placeholder={placeholder}
      value={text}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className={className}
    />
  );
}
