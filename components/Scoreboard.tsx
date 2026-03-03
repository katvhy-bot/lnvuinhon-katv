import React from 'react';

interface ScoreboardProps {
  correct: number;
  total: number;
  elapsedTime: number;
}

const ClockIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"></path>
    </svg>
);

const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
};

const Scoreboard: React.FC<ScoreboardProps> = ({ correct, total, elapsedTime }) => {
  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-4 flex-grow flex justify-around items-center text-slate-700">
      <div className="text-center">
        <h2 className="text-lg font-bold text-slate-600">Điểm số</h2>
        <div className="text-3xl font-extrabold text-sky-700">
          {correct} / {total}
        </div>
      </div>
      <div className="border-l border-slate-300 h-12"></div>
      <div className="text-center">
        <h2 className="text-lg font-bold text-slate-600">Thời gian</h2>
        <div className="flex items-center gap-2 text-3xl font-extrabold text-sky-700">
          <ClockIcon className="w-7 h-7" />
          <span>{formatTime(elapsedTime)}</span>
        </div>
      </div>
    </div>
  );
};

export default Scoreboard;