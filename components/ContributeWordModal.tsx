import React, { useState, FormEvent } from 'react';
import type { PracticeWord } from '../types';

interface ContributeWordModalProps {
  onContribute: (newWord: PracticeWord) => void;
  onClose: () => void;
}

const ContributeWordModal: React.FC<ContributeWordModalProps> = ({ onContribute, onClose }) => {
  const [word, setWord] = useState('');
  const [startsWith, setStartsWith] = useState<'L' | 'N'>('L');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleWordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newWord = e.target.value;
    setWord(newWord);
    setError(null); // Clear error on new input

    const trimmedLower = newWord.trim().toLowerCase();
    if (trimmedLower.startsWith('l')) {
        setStartsWith('L');
    } else if (trimmedLower.startsWith('n')) {
        setStartsWith('N');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedWord = word.trim();
    if (!trimmedWord) {
      setError('Vui lòng nhập một từ.');
      return;
    }

    const firstLetter = trimmedWord.charAt(0).toUpperCase();
    if (firstLetter !== 'L' && firstLetter !== 'N') {
      setError('Từ phải bắt đầu bằng L hoặc N.');
      return;
    }
    
    if (firstLetter !== startsWith) {
        setError(`Từ bắt đầu bằng '${firstLetter}' nhưng bạn đã chọn '${startsWith}'.`);
        return;
    }

    onContribute({
      word: trimmedWord,
      startsWith: startsWith,
      difficulty: 1, // Default difficulty to 1 as requested
    });

    setSuccess(true);
    setWord(''); // Clear input for next contribution
    setTimeout(() => {
        // We can either close the modal or reset the success state
        // For now, let's reset to allow multiple contributions
        setSuccess(false);
    }, 2000);
  };

  return (
    <div 
        className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={onClose}
        aria-modal="true"
        role="dialog"
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-md relative"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
      >
        <button 
            onClick={onClose} 
            className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Đóng"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
        </button>
        
        <h2 className="text-2xl font-bold text-indigo-800 text-center">Đóng góp từ mới</h2>
        <p className="text-center text-gray-600 mt-2">
            Từ của bạn sẽ được thêm vào danh sách luyện tập cá nhân.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="word-input" className="block text-sm font-medium text-gray-700">
              Từ mới
            </label>
            <input
              type="text"
              id="word-input"
              value={word}
              onChange={handleWordChange}
              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="Ví dụ: Lung linh"
              autoFocus
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-gray-700">Bắt đầu bằng</span>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <label className={`relative flex items-center justify-center p-3 border rounded-lg cursor-pointer transition-colors ${startsWith === 'L' ? 'bg-indigo-100 border-indigo-500 text-indigo-800' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}>
                <input type="radio" name="startsWith" value="L" checked={startsWith === 'L'} onChange={() => setStartsWith('L')} className="sr-only" />
                <span className="text-xl font-bold">L</span>
              </label>
              <label className={`relative flex items-center justify-center p-3 border rounded-lg cursor-pointer transition-colors ${startsWith === 'N' ? 'bg-indigo-100 border-indigo-500 text-indigo-800' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}>
                <input type="radio" name="startsWith" value="N" checked={startsWith === 'N'} onChange={() => setStartsWith('N')} className="sr-only" />
                <span className="text-xl font-bold">N</span>
              </label>
            </div>
          </div>
          
          {error && <p className="text-sm text-red-600">{error}</p>}
          {success && <p className="text-sm text-green-600 font-semibold">Cảm ơn bạn! Từ đã được thêm thành công.</p>}

          <div className="flex flex-col sm:flex-row-reverse gap-3 pt-2">
            <button
                type="submit"
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:w-auto"
            >
              Thêm từ
            </button>
            <button
                type="button"
                onClick={onClose}
                className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:w-auto"
            >
              Hủy
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContributeWordModal;
