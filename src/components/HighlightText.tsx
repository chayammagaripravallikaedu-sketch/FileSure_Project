import { normalizeText } from '../utils/normalization';

interface HighlightTextProps {
  text: string;
  query: string;
  className?: string;
}

/**
 * Safely highlights matching query tokens within text.
 */
export function HighlightText({ text, query, className = '' }: HighlightTextProps) {
  const cleanQuery = normalizeText(query);
  if (!cleanQuery || cleanQuery.length < 2) {
    return <span className={className}>{text}</span>;
  }

  const tokens = Array.from(
    new Set(
      cleanQuery
        .split(' ')
        .map((t) => t.trim())
        .filter((t) => t.length >= 2)
    )
  );

  if (tokens.length === 0) {
    return <span className={className}>{text}</span>;
  }

  const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        const isMatch = tokens.some(
          (t) => part.toLowerCase() === t.toLowerCase()
        );
        return isMatch ? (
          <mark
            key={idx}
            className="rounded-xs bg-[#DBEAFE] px-0.5 text-[#14243A] font-semibold"
          >
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        );
      })}
    </span>
  );
}
