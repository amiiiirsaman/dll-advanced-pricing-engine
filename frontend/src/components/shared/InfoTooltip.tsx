import { useState } from 'react';

interface Props {
  text: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

export default function InfoTooltip({ text, position = 'top' }: Props) {
  const [show, setShow] = useState(false);

  const positionClasses: Record<string, string> = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  return (
    <span
      className="relative inline-flex items-center ml-1.5 cursor-help"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-gray-200 hover:bg-dll-primary hover:text-white text-gray-500 text-[10px] font-bold transition-colors">
        i
      </span>
      {show && (
        <span
          className={`absolute z-50 ${positionClasses[position]} px-3 py-2 text-xs text-white bg-gray-800 rounded-md shadow-lg whitespace-normal max-w-xs min-w-[200px] leading-relaxed`}
        >
          {text}
        </span>
      )}
    </span>
  );
}