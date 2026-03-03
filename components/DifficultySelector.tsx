import React, { useState } from 'react';
import type { Difficulty } from '../types';
import { WORD_LIST } from '../constants';

interface GameSetupProps {
  playerName: string;
  onStartGame: (difficulty: Difficulty, numQuestions: number) => void;
  onLogout: () => void;
  onViewLeaderboard: () => void;
  voices: SpeechSynthesisVoice[];
  selectedVoiceURI: string | null;
  onVoiceChange: (uri: string) => void;
}

const allWordsCount = WORD_LIST.length;

const getAvailableQuestionCounts = (): number[] => {
    const counts = [6, 10, 20, 30, 50];
    // All difficulties use the same full word list
    return counts.filter(c => c < allWordsCount);
};

const DifficultyButton: React.FC<{
    icon: string;
    title: string;
    description: string;
    bgColor: string;
    onClick: () => void;
    isSelected: boolean;
}> = ({ icon, title, description, bgColor, onClick, isSelected }) => (
    <button
        onClick={onClick}
        className={`w-full p-6 text-left rounded-2xl shadow-lg transition-all transform hover:scale-105 focus:outline-none ${bgColor} ${isSelected ? 'ring-4 ring-white ring-opacity-75' : ''}`}
    >
        <div className="flex items-center gap-4">
            <span className="text-4xl">{icon}</span>
            <div>
                <h3 className="text-2xl font-bold text-white">{title}</h3>
                <p className="mt-1 text-white/90">{description}</p>
            </div>
        </div>
    </button>
);


const GameSetup: React.FC<GameSetupProps> = ({ 
    playerName, 
    onStartGame, 
    onLogout, 
    onViewLeaderboard,
    voices,
    selectedVoiceURI,
    onVoiceChange
}) => {
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [numQuestions, setNumQuestions] = useState<number>(10);
  
  const availableQuestionCounts = difficulty ? getAvailableQuestionCounts() : [];

  const handleDifficultySelect = (selected: Difficulty) => {
    setDifficulty(selected);
    // Reset numQuestions if the current selection is not available for the new difficulty
    if (!getAvailableQuestionCounts().includes(numQuestions)) {
        setNumQuestions(10);
    }
  };
  
  const handleStart = () => {
    if(difficulty) {
        onStartGame(difficulty, numQuestions);
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-6 md:p-8 animate-fade-in">
      <div className="flex justify-between items-start mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Chọn chế độ chơi</h2>
        <button onClick={onLogout} className="text-sm font-semibold text-sky-600 hover:underline bg-white/50 py-1 px-3 rounded-full">Đổi người chơi</button>
      </div>
      
      <div className="space-y-6">
        <div>
            <h3 className="font-bold text-slate-700 mb-3 text-lg">1. Chọn độ khó:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <DifficultyButton 
                   icon="🌱"
                   title="Dễ"
                   description="Từ ngữ đơn giản, quen thuộc."
                   bgColor="bg-gradient-to-br from-emerald-500 to-green-600 focus:ring-green-300"
                   onClick={() => handleDifficultySelect('easy')}
                   isSelected={difficulty === 'easy'}
               />
               <DifficultyButton 
                   icon="🚀"
                   title="Khó"
                   description="Nghe 1 lần, 3 giây trả lời, tốc độ nhanh."
                   bgColor="bg-gradient-to-br from-amber-500 to-orange-600 focus:ring-red-300"
                   onClick={() => handleDifficultySelect('hard')}
                   isSelected={difficulty === 'hard'}
               />
            </div>
        </div>
        
        {difficulty && (
            <div className="animate-fade-in">
                <h3 className="font-bold text-slate-700 mb-3 text-lg">2. Chọn số câu:</h3>
                <div className="flex flex-wrap gap-3">
                    {availableQuestionCounts.map(count => (
                        <button key={count} onClick={() => setNumQuestions(count)} className={`px-5 py-2 rounded-full font-bold transition-all transform hover:scale-105 ${numQuestions === count ? 'bg-sky-600 text-white shadow-md' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}>{count} câu</button>
                    ))}
                </div>
            </div>
        )}

        {voices.length > 0 && (
             <div className="animate-fade-in">
                <h3 className="font-bold text-slate-700 mb-3 text-lg">3. Chọn giọng đọc:</h3>
                <select 
                    value={selectedVoiceURI || ''} 
                    onChange={(e) => onVoiceChange(e.target.value)}
                    className="w-full p-3 rounded-xl border-2 border-slate-200 bg-white text-slate-700 focus:border-sky-500 focus:ring focus:ring-sky-200 transition-all font-medium"
                >
                    {voices.filter(v => v.name.toLowerCase().includes('microsoft')).length > 0 && (
                        <optgroup label="Giọng đọc đề xuất (Microsoft)">
                            {voices.filter(v => v.name.toLowerCase().includes('microsoft')).map(voice => (
                                <option key={voice.voiceURI} value={voice.voiceURI}>
                                    {voice.name}
                                </option>
                            ))}
                        </optgroup>
                    )}
                    {voices.filter(v => v.name.toLowerCase().includes('google') && !v.name.toLowerCase().includes('microsoft')).length > 0 && (
                        <optgroup label="Giọng đọc Google">
                            {voices.filter(v => v.name.toLowerCase().includes('google') && !v.name.toLowerCase().includes('microsoft')).map(voice => (
                                <option key={voice.voiceURI} value={voice.voiceURI}>
                                    {voice.name}
                                </option>
                            ))}
                        </optgroup>
                    )}
                    {voices.filter(v => !v.name.toLowerCase().includes('microsoft') && !v.name.toLowerCase().includes('google')).length > 0 && (
                        <optgroup label="Giọng đọc khác">
                            {voices.filter(v => !v.name.toLowerCase().includes('microsoft') && !v.name.toLowerCase().includes('google')).map(voice => (
                                <option key={voice.voiceURI} value={voice.voiceURI}>
                                    {voice.name}
                                </option>
                            ))}
                        </optgroup>
                    )}
                </select>
                <p className="text-sm text-slate-500 mt-2 italic">
                    * Mẹo: Các giọng đọc của Microsoft thường tự nhiên hơn.
                </p>
            </div>
        )}
      </div>

      <div className="mt-8 flex flex-col sm:flex-row gap-4">
        <button
            onClick={handleStart}
            disabled={!difficulty}
            className="w-full flex-1 py-4 px-6 bg-sky-600 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-all transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:scale-100"
        >
          Bắt đầu
        </button>
        <button
            onClick={onViewLeaderboard}
            className="w-full sm:w-auto py-4 px-6 bg-white text-sky-700 rounded-xl shadow-md border-2 border-sky-200 hover:bg-sky-100 transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 font-bold text-lg"
        >
          Bảng xếp hạng
        </button>
      </div>
    </div>
  );
};

export default GameSetup;