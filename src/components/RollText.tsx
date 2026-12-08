import React from 'react';
import { splitRollChars } from '../utils/portfolioLogic';

interface RollTextProps {
  text: string;
  className?: string;
}

export const RollText: React.FC<RollTextProps> = ({ text, className = '' }) => {
  const chars = splitRollChars(text);
  return (
    <span className={`roll-root ${className}`.trim()}>
      <span className="roll-label">{text}</span>
      <span className="roll-track" aria-hidden="true">
        {chars.map((item, idx) => (
          <span
            key={idx}
            className="roll-letter"
            data-letter={item.char}
            style={{ '--roll-delay': `${item.delayMs}ms` } as React.CSSProperties}
          >
            {item.char === ' ' ? '\u00A0' : item.char}
          </span>
        ))}
      </span>
    </span>
  );
};
