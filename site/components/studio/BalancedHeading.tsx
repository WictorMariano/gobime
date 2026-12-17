import type { HTMLAttributes } from 'react';

/** Keep words in semantic groups so responsive headings never strand one word. */
export function BalancedText({ text }: { text: string }) {
  const groups: string[] = [];
  const phrases = text.trim().split(/(?<=[.!?])\s+/);
  for (const phrase of phrases) {
    const words = phrase.split(/\s+/);
    for (let i = 0; i < words.length;) {
      const count = words.length - i === 3 ? 3 : 2;
      groups.push(words.slice(i, i + count).join(' '));
      i += count;
    }
  }
  return <>{groups.map((group, index) => <span key={index}><span className="r-word-group">{group}</span>{index < groups.length - 1 ? ' ' : ''}</span>)}</>;
}

export function BalancedHeading({ text, as: Tag = 'h2', ...props }: HTMLAttributes<HTMLHeadingElement> & { text: string; as?: 'h1' | 'h2' | 'h3' }) {
  return <Tag {...props}><BalancedText text={text} /></Tag>;
}
