
import React, { useState } from 'react';
import type { ScoreRecord, Difficulty } from '../types';

interface LeaderboardProps {
  scores: ScoreRecord[];
  currentRecordId: string | null;
  onBack: () => void;
  onClearScores: () => void;
}

const TrophyIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M20.2,6H22V3H2v3h1.8c0.4,2.2,2.3,4,4.7,4s4.3-1.8,4.7-4h1.6c0.4,2.2,2.3,4,4.7,4S19.8,8.2,20.2,6z M12,11 c-1.7,0-3-1.3-3-3s1.3-3,3-3s3,1.3,3,3S13.7,11,12,11z M12,7c-0.6,0-1,0.4-1,1s0.4,1,1,1s1-0.4,1-1S12.6,7,12,7z M21,13 c-1.1,0-2,0.9-2,2v5H5v-5c0-1.1-0.9-2-2-2s-2,0.9-2,2v6c0,1.1,0.9,2,2,2h18c1.1,0,2-0.9,2-2v-6C23,13.9,22.1,13,21,13z"/></svg>
);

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

const Leaderboard: React.FC<LeaderboardProps> = ({ scores, currentRecordId, onBack, onClearScores }) => {
  const lastGame = currentRecordId ? scores.find(s => s.id === currentRecordId) : null;
  const [activeTab, setActiveTab] = useState<Difficulty>(lastGame ? lastGame.difficulty : 'easy');

  const filteredScores = scores.filter(score => score.difficulty === activeTab);

  const getRankColor = (rank: number) => {
    if (rank === 0) return 'text-amber-500';
    if (rank === 1) return 'text-slate-500';
    if (rank === 2) return 'text-orange-500';
    return 'text-slate-500';
  }

  const getRankItemClass = (rank: number, id: string) => {
    let classes = 'flex items-center justify-between p-3 rounded-xl transition-all shadow-sm ';
    if (id === currentRecordId) {
      classes += 'bg-sky-200 scale-105 shadow-lg ring-2 ring-sky-400 ';
      return classes;
    }
    if (rank === 0) return classes + 'bg-gradient-to-r from-amber-100 to-yellow-200';
    if (rank === 1) return classes + 'bg-gradient-to-r from-slate-100 to-gray-200';
    if (rank === 2) return classes + 'bg-gradient-to-r from-orange-100 to-amber-200';
    return classes + 'bg-white/70';
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-6 md:p-8 w-full animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl md:text-3xl font-extrabold text-sky-800 flex items-center gap-3">
            <TrophyIcon className="w-9 h-9 text-yellow-500" />
            Bảng xếp hạng
        </h2>
        <button
            onClick={onBack}
            className="py-2 px-5 bg-white text-sky-700 font-bold rounded-xl shadow-md border-2 border-sky-200 hover:bg-sky-100 transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500"
        >
            Quay lại
        </button>
      </div>
      
      <div className="flex border-b-2 border-slate-200 mb-4">
        <button
            onClick={() => setActiveTab('easy')}
            className={`px-6 py-3 font-bold text-lg transition-colors ${activeTab === 'easy' ? 'text-sky-600 border-b-4 border-sky-600' : 'text-slate-500 hover:text-slate-800'}`}
        >
          Dễ
        </button>
        <button
            onClick={() => setActiveTab('hard')}
            className={`px-6 py-3 font-bold text-lg transition-colors ${activeTab === 'hard' ? 'text-amber-600 border-b-4 border-amber-600' : 'text-slate-500 hover:text-slate-800'}`}
        >
          Khó
        </button>
      </div>

      {filteredScores.length === 0 ? (
        <p className="text-center text-slate-600 py-8 font-semibold text-lg">Chưa có thành tích nào ở mức {activeTab === 'easy' ? 'Dễ' : 'Khó'}.</p>
      ) : (
        <div className="max-h-[45vh] overflow-y-auto pr-2 -mr-2">
            <ol className="space-y-3">
            {filteredScores.slice(0, 50).map((score, index) => ( // Limit to top 50
                <li key={score.id} className={getRankItemClass(index, score.id)}>
                <div className="flex items-center gap-4">
                    <span className={`text-2xl font-extrabold w-8 text-center ${getRankColor(index)}`}>{index + 1}</span>
                    <div>
                        <p className="font-bold text-lg text-slate-800">{score.playerName}</p>
                         <div className="flex items-center gap-4 text-sm text-slate-500 mt-1 font-semibold">
                            <span>
                                {new Date(score.timestamp).toLocaleDateString('vi-VN')}
                            </span>
                            <span className="flex items-center gap-1">
                                <ClockIcon className="w-4 h-4" />
                                {formatTime(score.duration)}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-extrabold text-sky-700">{score.correct}/{score.total}</p>
                </div>
                </li>
            ))}
            </ol>
        </div>
      )}

      {scores.length > 0 && (
          <div className="mt-6 text-center border-t pt-6 border-slate-200">
            <button
                onClick={onClearScores}
                className="py-2 px-5 bg-red-100 text-red-700 font-bold rounded-xl shadow-sm border-2 border-red-200 hover:bg-red-200 hover:text-red-800 transition-colors focus:outline-none focus:ring-2 focus:ring-red-400"
                aria-label="Xóa tất cả thành tích"
            >
                Xóa tất cả thành tích
            </button>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;