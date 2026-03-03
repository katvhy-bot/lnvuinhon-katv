

import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { PracticeWord, Difficulty } from '../types';

// =================================================================
// Confetti Component Logic
// =================================================================
const Confetti: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationFrameId = useRef<number>();

    const draw = useCallback((ctx: CanvasRenderingContext2D, particles: any[]) => {
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        particles.forEach(p => {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.opacity;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.5);
            ctx.restore();
        });
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        // Do not scale context, use full resolution
        
        const colors = ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50', '#8bc344', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800', '#ff5722'];
        const numParticles = 200;
        let particles: any[] = [];

        for (let i = 0; i < numParticles; i++) {
            particles.push({
                x: canvas.width / 2,
                y: canvas.height,
                vx: (Math.random() - 0.5) * 15 * dpr,
                vy: Math.random() * -30 * dpr - (10 * dpr),
                size: (Math.random() * 10 + 5) * dpr,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.2,
                color: colors[Math.floor(Math.random() * colors.length)],
                opacity: 1,
            });
        }

        let animationStartTime: number | null = null;
        const animationDuration = 4000;

        const animate = (timestamp: number) => {
            if (!animationStartTime) animationStartTime = timestamp;
            const elapsedTime = timestamp - animationStartTime;

            let activeParticles = 0;
            particles.forEach(p => {
                p.vy += 0.5 * dpr; // gravity
                p.x += p.vx;
                p.y += p.vy;
                p.rotation += p.rotationSpeed;
                
                if (elapsedTime > animationDuration * 0.7) {
                    p.opacity -= 0.02;
                }
                
                if (p.opacity > 0) activeParticles++;
            });

            draw(ctx, particles);

            if (elapsedTime < animationDuration && activeParticles > 0) {
                animationFrameId.current = requestAnimationFrame(animate);
            } else {
                onComplete();
            }
        };

        animationFrameId.current = requestAnimationFrame(animate);

        return () => {
            if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        };
    }, [draw, onComplete]);

    return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full pointer-events-none z-50" />;
};


// =================================================================
// Sound Effect Logic
// =================================================================
const audioContext = typeof window !== 'undefined' ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;

const playCorrectSound = () => {
  // Fix: Correctly resume audio context if suspended.
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  if (!audioContext) return;
  const now = audioContext.currentTime;

  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(523.25, now); // C5
  oscillator.frequency.exponentialRampToValueAtTime(1046.50, now + 0.4); // C6

  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(0.3, now + 0.05);
  gainNode.gain.linearRampToValueAtTime(0, now + 0.4);

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.start(now);
  oscillator.stop(now + 0.5);
};

const playIncorrectSound = () => {
  // Fix: Correctly resume audio context if suspended.
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  if (!audioContext) return;
  const now = audioContext.currentTime;

  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.type = 'square';
  oscillator.frequency.setValueAtTime(164.81, now); // E3
  oscillator.frequency.exponentialRampToValueAtTime(100, now + 0.2);

  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(0.2, now + 0.05);
  gainNode.gain.linearRampToValueAtTime(0, now + 0.2);

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.start(now);
  oscillator.stop(now + 0.3);
};


interface WordCardProps {
  word: PracticeWord;
  onCorrect: () => void;
  onIncorrect: () => void;
  onNext: () => void;
  isLastWord: boolean;
  difficulty: Difficulty;
  speechRate: number;
  onSpeechRateChange: (rate: number) => void;
  voices: SpeechSynthesisVoice[];
  selectedVoiceURI: string | null;
  onVoiceChange: (uri: string) => void;
}

const TIMER_DURATION = 3; // 3 seconds for hard mode

const SpeakerIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"></path>
    </svg>
);

const WordCard: React.FC<WordCardProps> = ({ word, onCorrect, onIncorrect, onNext, isLastWord, difficulty, speechRate, onSpeechRateChange, voices, selectedVoiceURI, onVoiceChange }) => {
  const [guess, setGuess] = useState<'L' | 'N' | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIMER_DURATION);
  const [showConfetti, setShowConfetti] = useState(false);
  const timerRef = useRef<number | null>(null);

  const handleTimesUp = useCallback(() => {
    if (isRevealed) return;
    setIsRevealed(true);
    playIncorrectSound();
    onIncorrect();
  }, [isRevealed, onIncorrect]);

  const speakWord = useCallback(() => {
    if (!word || typeof window.speechSynthesis === 'undefined') {
      alert('Trình duyệt của bạn không hỗ trợ tính năng này.');
      return;
    }
    window.speechSynthesis.cancel();
    
    setIsSpeaking(true);
    const utterance = new SpeechSynthesisUtterance(word.word);
    utterance.lang = 'vi-VN';
    utterance.rate = difficulty === 'hard' ? 1.0 : speechRate;
    
    if (selectedVoiceURI) {
        const voice = voices.find(v => v.voiceURI === selectedVoiceURI);
        if (voice) {
            utterance.voice = voice;
        }
    }

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (e) => {
        console.error("Speech synthesis error:", e);
        setIsSpeaking(false);
    };
    window.speechSynthesis.speak(utterance);
  }, [word, speechRate, voices, selectedVoiceURI, difficulty]);

  useEffect(() => {
    if (difficulty === 'hard' && !isRevealed) {
        timerRef.current = window.setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current!);
                    handleTimesUp();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    }
    return () => {
        if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [difficulty, isRevealed, handleTimesUp]);
  
  useEffect(() => {
    const timer = setTimeout(() => {
        speakWord();
    }, 300);
    return () => {
        clearTimeout(timer);
        if(window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
    };
  }, [speakWord]);
  
  const handleGuess = (selected: 'L' | 'N') => {
    if (isRevealed) return;
    setGuess(selected);
    setIsRevealed(true);
    if (selected === word.startsWith) {
      playCorrectSound();
      setShowConfetti(true);
      onCorrect();
    } else {
      playIncorrectSound();
      onIncorrect();
    }
  };

  const isCorrect = guess === word.startsWith;

  const getButtonClass = (letter: 'L' | 'N', baseClass: string) => {
    if (!isRevealed) {
      return `${baseClass} text-white transform hover:-translate-y-1 hover:shadow-2xl focus:ring-4`;
    }
    if (letter === word.startsWith) {
      return "bg-green-500 text-white ring-4 ring-white/50";
    }
    if (letter === guess) {
      return "bg-red-500 text-white";
    }
    return "bg-slate-300 text-slate-500 cursor-not-allowed opacity-80";
  };
  
  const microsoftVoices = voices.filter(v => v.name.toLowerCase().includes('microsoft'));
  const googleVoices = voices.filter(v => v.name.toLowerCase().includes('google') && !v.name.toLowerCase().includes('microsoft'));
  const otherVoices = voices.filter(v => !v.name.toLowerCase().includes('microsoft') && !v.name.toLowerCase().includes('google'));

  return (
    <div className="bg-white/90 rounded-3xl shadow-2xl p-6 md:p-8 transition-all duration-500 ease-in-out">
        {showConfetti && <Confetti onComplete={() => setShowConfetti(false)} />}
        {difficulty === 'hard' && !isRevealed && (
            <div className="w-full bg-slate-200 rounded-full h-3.5 mb-4 shadow-inner">
                <div
                    className="bg-gradient-to-r from-amber-400 to-orange-500 h-3.5 rounded-full"
                    style={{ 
                        width: `${(timeLeft / TIMER_DURATION) * 100}%`,
                        transition: timeLeft === TIMER_DURATION ? 'none' : 'width 1s linear'
                    }}
                ></div>
            </div>
        )}
      <div className="flex flex-col items-center">
        <button
          onClick={speakWord}
          disabled={isSpeaking || difficulty === 'hard'}
          className="w-28 h-28 md:w-32 md:h-32 rounded-full bg-yellow-400 text-yellow-900 flex items-center justify-center shadow-lg transition-transform transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-yellow-300 disabled:bg-yellow-300 disabled:cursor-wait disabled:scale-100"
          aria-label="Nghe lại từ"
        >
          <SpeakerIcon className={`w-14 h-14 md:w-16 md:h-16 ${isSpeaking ? 'animate-pulse' : ''}`} />
        </button>
        <div className="mt-4 text-center">
          <p className="text-slate-500 font-semibold">Bấm vào loa để nghe từ</p>
          <div className="mt-4 w-full max-w-lg mx-auto">
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                <div>
                    <label htmlFor="voice-select" className="text-sm text-slate-600 mr-2 font-bold">Giọng đọc:</label>
                    <select
                        id="voice-select"
                        value={selectedVoiceURI || ''}
                        onChange={(e) => onVoiceChange(e.target.value)}
                        className="rounded-lg border-slate-300 shadow-sm focus:border-sky-400 focus:ring focus:ring-sky-300 focus:ring-opacity-50 text-sm py-1.5 px-2 font-semibold"
                        aria-label="Chọn giọng đọc"
                        disabled={voices.length === 0}
                    >
                        {voices.length > 0 ? (
                          <>
                            {microsoftVoices.length > 0 && (
                                <optgroup label="Giọng đọc đề xuất (Microsoft)">
                                    {microsoftVoices.map(voice => (
                                        <option key={voice.voiceURI} value={voice.voiceURI}>
                                            {voice.name}
                                        </option>
                                    ))}
                                </optgroup>
                            )}
                            {googleVoices.length > 0 && (
                                <optgroup label="Giọng đọc Google">
                                    {googleVoices.map(voice => (
                                        <option key={voice.voiceURI} value={voice.voiceURI}>
                                            {voice.name}
                                        </option>
                                    ))}
                                </optgroup>
                            )}
                            {otherVoices.length > 0 && (
                                <optgroup label="Giọng đọc khác">
                                    {otherVoices.map(voice => (
                                        <option key={voice.voiceURI} value={voice.voiceURI}>
                                            {voice.name}
                                        </option>
                                    ))}
                                </optgroup>
                            )}
                          </>
                        ) : (
                          <option>Đang tải giọng đọc...</option>
                        )}
                    </select>
                </div>
                {difficulty !== 'hard' && (
                  <div>
                      <label htmlFor="speed-select" className="text-sm text-slate-600 mr-2 font-bold">Tốc độ:</label>
                      <select
                          id="speed-select"
                          value={speechRate}
                          onChange={(e) => onSpeechRateChange(Number(e.target.value))}
                          className="rounded-lg border-slate-300 shadow-sm focus:border-sky-400 focus:ring focus:ring-sky-300 focus:ring-opacity-50 text-sm py-1.5 px-2 font-semibold"
                          aria-label="Chọn tốc độ đọc"
                      >
                          <option value="0.5">Rất chậm</option>
                          <option value="0.65">Chậm</option>
                          <option value="0.8">Vừa</option>
                          <option value="1.0">Nhanh</option>
                      </select>
                  </div>
                )}
            </div>
          </div>
        </div>
      </div>

      {isRevealed && (
         <div className="mt-8 flex flex-col items-center justify-center gap-4 w-full animate-fade-in">
            <div className={`text-center p-4 rounded-xl w-full ${guess !== null && isCorrect ? 'bg-green-100' : 'bg-red-100'}`}>
                <p className={`font-bold text-2xl mb-1 ${guess !== null && isCorrect ? 'text-green-800' : 'text-red-800'}`}>
                    {guess === null ? 'Hết giờ!' : (isCorrect ? 'Chính xác!' : 'Chưa đúng!')}
                </p>
                <p className="text-6xl md:text-7xl font-extrabold tracking-wider text-sky-800">{word.word}</p>
            </div>
        </div>
      )}
      
      <div className="mt-8">
        {!isRevealed ? (
            <div className="grid grid-cols-2 gap-4 md:gap-6">
                <button
                  onClick={() => handleGuess('L')}
                  disabled={isRevealed}
                  className={`py-8 md:py-10 text-5xl md:text-6xl font-extrabold rounded-2xl shadow-lg transition-all duration-300 focus:outline-none disabled:opacity-70 ${getButtonClass('L', 'bg-blue-500 focus:ring-blue-300')}`}
                >
                  L
                </button>
                <button
                  onClick={() => handleGuess('N')}
                  disabled={isRevealed}
                  className={`py-8 md:py-10 text-5xl md:text-6xl font-extrabold rounded-2xl shadow-lg transition-all duration-300 focus:outline-none disabled:opacity-70 ${getButtonClass('N', 'bg-teal-500 focus:ring-teal-300')}`}
                >
                  N
                </button>
            </div>
        ) : (
            <div className="grid grid-cols-3 gap-4 md:gap-6 items-stretch animate-fade-in">
                <button
                  disabled
                  className={`py-8 md:py-10 text-5xl md:text-6xl font-extrabold rounded-2xl shadow-lg transition-all duration-300 focus:outline-none disabled:opacity-70 ${getButtonClass('L', '')}`}
                >
                  L
                </button>
                
                <button
                    onClick={onNext}
                    className="w-full h-full flex flex-col items-center justify-center gap-2 p-2 bg-sky-600 text-white font-bold rounded-2xl shadow-lg hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-all transform hover:scale-105 text-lg md:text-xl"
                    aria-label="Câu tiếp theo"
                >
                    <span>{isLastWord ? 'Hoàn thành' : 'Câu tiếp theo'}</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                </button>
                
                <button
                  disabled
                  className={`py-8 md:py-10 text-5xl md:text-6xl font-extrabold rounded-2xl shadow-lg transition-all duration-300 focus:outline-none disabled:opacity-70 ${getButtonClass('N', '')}`}
                >
                  N
                </button>
            </div>
        )}
      </div>

    </div>
  );
};

export default WordCard;