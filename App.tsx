
import React, { useState, useCallback, useEffect } from 'react';
import { WORD_LIST } from './constants';
import type { PracticeWord, Difficulty, GameMode, ScoreRecord } from './types';
import WordCard from './components/WordCard';
import Scoreboard from './components/Scoreboard';
import FinalScore from './components/FinalScore';
// Fix: Corrected the import path for the GameSetup component.
import GameSetup from './components/DifficultySelector';
import ContributeWordModal from './components/ContributeWordModal';
import LoginScreen from './components/LoginScreen';
import Leaderboard from './components/Leaderboard';

const BackIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"></path>
    </svg>
);

const App: React.FC = () => {
  const [gameState, setGameState] = useState<'login' | 'setup' | 'playing' | 'finished' | 'leaderboard'>('login');
  const [currentPlayer, setCurrentPlayer] = useState<string | null>(null);
  const [sessionData, setSessionData] = useState<{
    words: PracticeWord[];
    difficulty: Difficulty;
    gameMode: GameMode;
    totalQuestions: number;
  } | null>(null);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [speechRate, setSpeechRate] = useState(0.8);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string | null>(null);
  const [isContributeModalOpen, setIsContributeModalOpen] = useState(false);
  const [userWords, setUserWords] = useState<PracticeWord[]>([]);
  const [leaderboard, setLeaderboard] = useState<ScoreRecord[]>([]);
  const [lastGameId, setLastGameId] = useState<string | null>(null);
  const [gameStartTime, setGameStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    try {
      const savedUserWords = localStorage.getItem('ln_practice_user_words');
      if (savedUserWords) setUserWords(JSON.parse(savedUserWords));

      const savedLeaderboard = localStorage.getItem('ln_practice_leaderboard');
      if (savedLeaderboard) setLeaderboard(JSON.parse(savedLeaderboard));
      
      const savedPlayer = localStorage.getItem('ln_practice_current_player');
      if(savedPlayer) {
        setCurrentPlayer(savedPlayer);
        setGameState('setup');
      }
    } catch (error) {
        console.error("Failed to load data from localStorage", error);
    }
  }, []);

  useEffect(() => {
    let timer: number | undefined;
    if (gameState === 'playing' && gameStartTime) {
      timer = window.setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - gameStartTime) / 1000));
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [gameState, gameStartTime]);

  useEffect(() => {
    const loadVoices = () => {
      if (typeof window.speechSynthesis === 'undefined') return;
      const availableVoices = window.speechSynthesis.getVoices();
      if (!availableVoices || availableVoices.length === 0) {
          return;
      }
      let vietnameseVoices = availableVoices.filter(voice => voice.lang.startsWith('vi'));
      
      if (vietnameseVoices.length > 0) {
        // Sort voices to prioritize Microsoft, then Google, then others.
        vietnameseVoices.sort((a, b) => {
            const aName = a.name.toLowerCase();
            const bName = b.name.toLowerCase();
            
            const aIsMs = aName.includes('microsoft');
            const bIsMs = bName.includes('microsoft');
            if (aIsMs !== bIsMs) return aIsMs ? -1 : 1;

            const aIsGoogle = aName.includes('google');
            const bIsGoogle = bName.includes('google');
            if (aIsGoogle !== bIsGoogle) return aIsGoogle ? -1 : 1;
            
            return aName.localeCompare(bName);
        });

        setVoices(vietnameseVoices);
        const savedVoiceURI = localStorage.getItem('ln_practice_voice_uri');
        
        if (savedVoiceURI && vietnameseVoices.some(v => v.voiceURI === savedVoiceURI)) {
            setSelectedVoiceURI(savedVoiceURI);
        } else {
            // Prioritize specific high-quality Microsoft voices "HoaiMy" or "NamMinh".
            const hoaiMyVoice = vietnameseVoices.find(v => v.name.includes('HoaiMy'));
            const namMinhVoice = vietnameseVoices.find(v => v.name.includes('NamMinh'));

            let defaultVoice: SpeechSynthesisVoice | undefined;
            if (hoaiMyVoice) {
                defaultVoice = hoaiMyVoice;
            } else if (namMinhVoice) {
                defaultVoice = namMinhVoice;
            } else {
                // Fallback to the first available voice in the sorted list.
                defaultVoice = vietnameseVoices[0];
            }
            
            if (defaultVoice) {
                const defaultVoiceURI = defaultVoice.voiceURI;
                setSelectedVoiceURI(defaultVoiceURI);
                localStorage.setItem('ln_practice_voice_uri', defaultVoiceURI);
            }
        }
      }
    };
    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    return () => { if (window.speechSynthesis) window.speechSynthesis.onvoiceschanged = null; }
  }, []);
  
  const handleVoiceChange = (uri: string) => {
    setSelectedVoiceURI(uri);
    localStorage.setItem('ln_practice_voice_uri', uri);
  };

  const handleLogin = (name: string) => {
    const trimmedName = name.trim();
    if(trimmedName) {
        setCurrentPlayer(trimmedName);
        localStorage.setItem('ln_practice_current_player', trimmedName);
        setGameState('setup');
    }
  };
  
  const handleLogout = () => {
    setCurrentPlayer(null);
    localStorage.removeItem('ln_practice_current_player');
    setGameState('login');
  };

  const handleStartGame = useCallback((selectedDifficulty: Difficulty, numQuestions: number) => {
    const wordPool = WORD_LIST; // All levels use the full word list now.
    const shuffled = [...wordPool].sort(() => Math.random() - 0.5);
    const wordsForSession = numQuestions > 0 ? shuffled.slice(0, numQuestions) : shuffled;

    setSessionData({
        words: wordsForSession,
        difficulty: selectedDifficulty,
        gameMode: 'system',
        totalQuestions: wordsForSession.length,
    });
    setCurrentWordIndex(0);
    setScore({ correct: 0, total: 0 });
    setGameStartTime(Date.now());
    setElapsedTime(0);
    setGameState('playing');
  }, []);
  
  const saveScore = useCallback(() => {
    if (!currentPlayer || !sessionData || !gameStartTime) return;

    const duration = Math.round((Date.now() - gameStartTime) / 1000);
    
    const newRecord: ScoreRecord = {
      id: `${Date.now()}-${currentPlayer}`,
      playerName: currentPlayer,
      correct: score.correct,
      total: score.total,
      difficulty: sessionData.difficulty,
      timestamp: Date.now(),
      duration: duration,
    };
    
    setLastGameId(newRecord.id);
    const updatedLeaderboard = [...leaderboard, newRecord]
      .sort((a, b) => {
        const scoreA = a.total > 0 ? a.correct / a.total : 0;
        const scoreB = b.total > 0 ? b.correct / b.total : 0;
        if (scoreB !== scoreA) return scoreB - scoreA;
        if (a.duration !== b.duration) return a.duration - b.duration;
        return a.timestamp - b.timestamp;
      });
      
    setLeaderboard(updatedLeaderboard);
    localStorage.setItem('ln_practice_leaderboard', JSON.stringify(updatedLeaderboard));
  }, [currentPlayer, score, sessionData, leaderboard, gameStartTime]);

  const handleCorrectAnswer = () => setScore(prev => ({ correct: prev.correct + 1, total: prev.total + 1 }));
  const handleIncorrectAnswer = () => setScore(prev => ({ ...prev, total: prev.total + 1 }));

  const handleNextWord = () => {
    if (sessionData && currentWordIndex < sessionData.words.length - 1) {
      setCurrentWordIndex(prev => prev + 1);
    } else {
      saveScore();
      setGameState('finished');
    }
  };

  const handlePlayAgain = () => {
    setGameState('setup');
    setSessionData(null);
  };
  
  const handleViewLeaderboard = () => {
      setGameState('leaderboard');
  }

  const handleContributeWord = (newWord: PracticeWord) => {
    const combinedWordList = [...WORD_LIST, ...userWords];
    if (!combinedWordList.some(w => w.word.toLowerCase() === newWord.word.toLowerCase())) {
        const updatedUserWords = [...userWords, newWord];
        setUserWords(updatedUserWords);
        localStorage.setItem('ln_practice_user_words', JSON.stringify(updatedUserWords));
    }
  };

  const handleClearLeaderboard = () => {
    if (window.confirm("Bạn có chắc chắn muốn xóa tất cả thành tích không? Hành động này không thể hoàn tác.")) {
        setLeaderboard([]);
        localStorage.removeItem('ln_practice_leaderboard');
        setLastGameId(null);
        handlePlayAgain(); // Automatically go back to setup screen
    }
  };
  
  const renderGameState = () => {
    switch(gameState) {
        case 'login':
            return <LoginScreen onLogin={handleLogin} />;
        case 'setup':
            return <GameSetup 
                playerName={currentPlayer!}
                onStartGame={handleStartGame}
                onLogout={handleLogout}
                onViewLeaderboard={handleViewLeaderboard}
                voices={voices}
                selectedVoiceURI={selectedVoiceURI}
                onVoiceChange={handleVoiceChange}
            />;
        case 'playing':
            if (!sessionData) return null;
            return (
                <>
                  <div className="flex justify-between items-center mb-6 gap-4">
                       <Scoreboard correct={score.correct} total={score.total} elapsedTime={elapsedTime} />
                       <button 
                          onClick={handlePlayAgain}
                          className="flex items-center gap-2 py-2 px-4 bg-white/70 text-gray-700 rounded-xl shadow-md hover:bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500"
                          aria-label="Quay về màn hình chọn cấp độ"
                       >
                          <BackIcon className="w-5 h-5" />
                          <span className="font-semibold hidden sm:inline">Quay lại</span>
                       </button>
                  </div>
                  <WordCard
                    key={currentWordIndex}
                    word={sessionData.words[currentWordIndex]}
                    onCorrect={handleCorrectAnswer}
                    onIncorrect={handleIncorrectAnswer}
                    onNext={handleNextWord}
                    isLastWord={currentWordIndex === sessionData.words.length - 1}
                    difficulty={sessionData.difficulty}
                    speechRate={speechRate}
                    onSpeechRateChange={setSpeechRate}
                    voices={voices}
                    selectedVoiceURI={selectedVoiceURI}
                    onVoiceChange={handleVoiceChange}
                  />
                </>
            );
        case 'finished':
            return <FinalScore score={score} onPlayAgain={handlePlayAgain} onViewLeaderboard={handleViewLeaderboard} />;
        case 'leaderboard':
            return <Leaderboard scores={leaderboard} currentRecordId={lastGameId} onBack={handlePlayAgain} onClearScores={handleClearLeaderboard} />;
        default:
            return <LoginScreen onLogin={handleLogin} />;
    }
  }

  return (
    <main 
        className="bg-gradient-to-br from-sky-200 to-blue-300 min-h-screen flex flex-col items-center justify-start p-4 pt-12"
        style={{
            backgroundImage: 'radial-gradient(circle at top left, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 20%), radial-gradient(circle at bottom right, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 25%)',
        }}
    >
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold text-sky-800 tracking-tight">
            Luyện Nghe L/N KaTV
          </h1>
          <p className="text-lg text-sky-700 mt-2 font-semibold">
            {gameState === 'playing' 
              ? 'Nghe và chọn chữ cái bắt đầu của từ.'
              : 'Một ứng dụng giúp bé học tốt hơn.'
            }
          </p>
           {currentPlayer && gameState !== 'login' && (
            <div className="mt-4 inline-block bg-white/50 backdrop-blur-sm p-2 px-4 rounded-full text-sm font-bold text-slate-700">
                Xin chào, {currentPlayer}! 👋
            </div>
           )}
        </header>

        {renderGameState()}

        {isContributeModalOpen && (
            <ContributeWordModal 
                onContribute={handleContributeWord}
                onClose={() => setIsContributeModalOpen(false)}
            />
        )}
      </div>
    </main>
  );
};

export default App;