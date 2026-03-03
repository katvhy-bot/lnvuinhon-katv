import React from 'react';

interface FinalScoreProps {
  score: {
    correct: number;
    total: number;
  };
  onPlayAgain: () => void;
  onViewLeaderboard: () => void;
}

const StarIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"></path>
    </svg>
)

const FinalScore: React.FC<FinalScoreProps> = ({ score, onPlayAgain, onViewLeaderboard }) => {
  const percentage = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
  let message = '';
  if (percentage >= 90) {
    message = 'Xuất sắc! Em làm rất tốt!';
  } else if (percentage >= 70) {
    message = 'Giỏi lắm! Cố gắng thêm chút nữa nhé!';
  } else if (percentage >= 50) {
    message = 'Khá tốt! Em có thể làm tốt hơn.';
  } else {
    message = 'Cần luyện tập thêm em nhé!';
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 text-center animate-fade-in relative overflow-hidden">
      <StarIcon className="absolute -top-4 -left-4 w-24 h-24 text-yellow-300/50 transform rotate-12" />
      <StarIcon className="absolute -bottom-6 -right-5 w-24 h-24 text-yellow-300/50 transform -rotate-12" />
      <h2 className="text-4xl font-extrabold text-sky-800">Hoàn thành!</h2>
      <p className="text-xl text-slate-600 mt-2 font-semibold">{message}</p>
      
      <div className="my-8">
        <p className="text-2xl text-slate-700 font-bold">Điểm của em:</p>
        <p className="text-7xl font-extrabold text-sky-600 my-2">
          {score.correct} / {score.total}
        </p>
        <div className="w-full bg-slate-200 rounded-full h-5 mt-4 shadow-inner">
          <div 
            className="bg-gradient-to-r from-green-400 to-emerald-500 h-5 rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
        <p className="text-3xl font-bold text-emerald-600 mt-2 flex items-center justify-center gap-2">
            {percentage}%
            <StarIcon className="w-8 h-8 text-yellow-400" />
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={onPlayAgain}
          className="w-full py-4 px-6 bg-sky-600 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-all transform hover:scale-105"
        >
          Chơi lại
        </button>
        <button
          onClick={onViewLeaderboard}
          className="w-full py-4 px-6 bg-white text-sky-700 rounded-xl shadow-md border-2 border-sky-200 hover:bg-sky-100 transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 font-bold text-lg transform hover:scale-105"
        >
          Bảng xếp hạng
        </button>
      </div>
    </div>
  );
};

export default FinalScore;