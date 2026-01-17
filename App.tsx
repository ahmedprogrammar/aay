
import React, { useState, useEffect, useCallback } from 'react';
import { Question, GameState, PRIZES, SAFE_LEVELS } from './types';
import { generateQuestion, getPhoneFriendAdvice, getAudiencePoll } from './services/gemini';
import PrizeLadder from './components/PrizeLadder';
import Lifelines from './components/Lifelines';
import QuestionCard from './components/QuestionCard';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    currentLevel: 0,
    score: 0,
    isGameOver: false,
    hasWon: false,
    usedLifelines: { fiftyFifty: false, phoneFriend: false, askAudience: false },
    removedOptions: [],
    selectedAnswer: null,
    status: 'idle'
  });

  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState<'phone' | 'audience' | 'win' | 'lose' | null>(null);
  const [modalContent, setModalContent] = useState<any>(null);

  const fetchNextQuestion = useCallback(async (level: number) => {
    setLoading(true);
    try {
      const q = await generateQuestion(level);
      setCurrentQuestion(q);
      setGameState(prev => ({ 
        ...prev, 
        status: 'playing', 
        selectedAnswer: null, 
        removedOptions: [] 
      }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const startGame = () => {
    setGameState({
      currentLevel: 0,
      score: 0,
      isGameOver: false,
      hasWon: false,
      usedLifelines: { fiftyFifty: false, phoneFriend: false, askAudience: false },
      removedOptions: [],
      selectedAnswer: null,
      status: 'playing'
    });
    fetchNextQuestion(0);
  };

  const handleSelectAnswer = (index: number) => {
    if (gameState.status !== 'playing') return;
    setGameState(prev => ({ ...prev, selectedAnswer: index, status: 'checking' }));

    setTimeout(() => {
      if (index === currentQuestion?.correctIndex) {
        if (gameState.currentLevel === 14) {
          setGameState(prev => ({ ...prev, isGameOver: true, hasWon: true, status: 'idle' }));
          setShowModal('win');
        } else {
          setGameState(prev => ({ ...prev, status: 'next_level' }));
          setTimeout(() => {
            setGameState(prev => ({ ...prev, currentLevel: prev.currentLevel + 1 }));
            fetchNextQuestion(gameState.currentLevel + 1);
          }, 2000);
        }
      } else {
        setGameState(prev => ({ ...prev, isGameOver: true, status: 'idle' }));
        setShowModal('lose');
      }
    }, 2000);
  };

  const useLifeline = async (type: 'fiftyFifty' | 'phoneFriend' | 'askAudience') => {
    if (!currentQuestion || gameState.status !== 'playing') return;

    setGameState(prev => ({
      ...prev,
      usedLifelines: { ...prev.usedLifelines, [type]: true }
    }));

    if (type === 'fiftyFifty') {
      const wrongIndices = [0, 1, 2, 3].filter(i => i !== currentQuestion.correctIndex);
      const toRemove = wrongIndices.sort(() => Math.random() - 0.5).slice(0, 2);
      setGameState(prev => ({ ...prev, removedOptions: toRemove }));
    } else if (type === 'phoneFriend') {
      setLoading(true);
      const advice = await getPhoneFriendAdvice(currentQuestion);
      setModalContent(advice);
      setShowModal('phone');
      setLoading(false);
    } else if (type === 'askAudience') {
      setLoading(true);
      const poll = await getAudiencePoll(currentQuestion);
      const data = poll.map((p, i) => ({ name: ['أ', 'ب', 'ج', 'د'][i], value: p }));
      setModalContent(data);
      setShowModal('audience');
      setLoading(false);
    }
  };

  const getCurrentPrize = () => {
    if (gameState.hasWon) return PRIZES[14];
    if (gameState.currentLevel === 0) return "0";
    
    // Calculate last safe prize
    let lastSafeIndex = -1;
    for (const safe of SAFE_LEVELS) {
      if (gameState.currentLevel > safe) {
        lastSafeIndex = safe;
      }
    }
    return lastSafeIndex >= 0 ? PRIZES[lastSafeIndex] : "0";
  };

  if (gameState.status === 'idle' && !gameState.isGameOver) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#0a1445] via-[#02041d] to-[#000000]">
        <div className="w-64 h-64 mb-8 relative">
          <div className="absolute inset-0 bg-blue-500 rounded-full opacity-20 blur-3xl"></div>
          <img src="https://picsum.photos/seed/millionaire/400" alt="Logo" className="w-full h-full rounded-full border-4 border-blue-400 shadow-[0_0_50px_rgba(37,99,235,0.5)] object-cover" />
        </div>
        <h1 className="text-5xl font-black mb-8 text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-600 drop-shadow-lg">من سيربح المليون؟</h1>
        <button 
          onClick={startGame}
          className="bg-blue-900 hover:bg-blue-800 text-white font-bold py-4 px-12 rounded-full border-2 border-blue-400 text-2xl transition-all hover:scale-110 shadow-[0_0_20px_rgba(59,130,246,0.5)]"
        >
          ابدأ اللعبة
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-row bg-[#01041d] text-white overflow-hidden font-['Tajawal']">
      <PrizeLadder currentLevel={gameState.currentLevel} />
      
      <main className="flex-1 flex flex-col p-4 md:p-8 relative">
        <div className="flex justify-between items-start mb-4">
          <div className="bg-[#020b4d] border border-blue-500 px-6 py-2 rounded-full shadow-lg">
            <span className="text-orange-400 font-bold ml-2">المستوى:</span>
            <span className="text-xl font-black">{gameState.currentLevel + 1}</span>
          </div>
          <div className="bg-[#020b4d] border border-blue-500 px-6 py-2 rounded-full shadow-lg">
            <span className="text-orange-400 font-bold ml-2">الجائزة الحالية:</span>
            <span className="text-xl font-black">{PRIZES[gameState.currentLevel]} ريال</span>
          </div>
        </div>

        <Lifelines 
          used={gameState.usedLifelines} 
          onUse={useLifeline} 
          disabled={gameState.status !== 'playing' || loading} 
        />

        <div className="flex-1 flex items-center justify-center">
          {loading ? (
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-xl text-blue-300">جاري التواصل مع الأستاذ جورج...</p>
            </div>
          ) : currentQuestion ? (
            <QuestionCard 
              text={currentQuestion.text}
              options={currentQuestion.options}
              onSelect={handleSelectAnswer}
              selectedAnswer={gameState.selectedAnswer}
              correctIndex={gameState.status === 'next_level' || gameState.isGameOver ? currentQuestion.correctIndex : null}
              removedOptions={gameState.removedOptions}
              disabled={gameState.status !== 'playing'}
            />
          ) : null}
        </div>

        {/* Modals */}
        {showModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-[#020b4d] border-2 border-blue-400 rounded-2xl p-8 max-w-lg w-full text-center shadow-[0_0_50px_rgba(59,130,246,0.3)]">
              {showModal === 'phone' && (
                <>
                  <h3 className="text-3xl font-bold mb-6 text-orange-400">📞 اتصال بصديق</h3>
                  <div className="bg-blue-900/50 p-6 rounded-xl border border-blue-500 mb-8 italic text-lg leading-relaxed">
                    "{modalContent}"
                  </div>
                  <button onClick={() => setShowModal(null)} className="bg-blue-600 hover:bg-blue-500 px-8 py-2 rounded-full font-bold">حسناً</button>
                </>
              )}
              {showModal === 'audience' && (
                <>
                  <h3 className="text-3xl font-bold mb-6 text-orange-400">👥 تصويت الجمهور</h3>
                  <div className="h-64 mb-8">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={modalContent}>
                        <XAxis dataKey="name" stroke="#60a5fa" />
                        <YAxis hide />
                        <Tooltip cursor={{fill: 'transparent'}} />
                        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                          {modalContent.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={index === currentQuestion?.correctIndex ? '#22c55e' : '#3b82f6'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <button onClick={() => setShowModal(null)} className="bg-blue-600 hover:bg-blue-500 px-8 py-2 rounded-full font-bold">فهمت</button>
                </>
              )}
              {showModal === 'win' && (
                <div className="animate-bounce">
                  <h3 className="text-4xl font-black mb-6 text-yellow-400">🎉 مبروك! 🎉</h3>
                  <p className="text-2xl mb-8">لقد أصبحت مليونيراً وفزت بـ 1,000,000 ريال!</p>
                  <button onClick={() => window.location.reload()} className="bg-yellow-600 hover:bg-yellow-500 px-12 py-4 rounded-full font-bold text-xl">العب مجدداً</button>
                </div>
              )}
              {showModal === 'lose' && (
                <div>
                  <h3 className="text-4xl font-black mb-6 text-red-500">للأسف!</h3>
                  <p className="text-2xl mb-4">إجابة خاطئة.</p>
                  <p className="text-xl mb-8 text-gray-300">لقد ربحت: <span className="text-orange-400 font-bold">{getCurrentPrize()} ريال</span></p>
                  <button onClick={() => window.location.reload()} className="bg-blue-600 hover:bg-blue-500 px-12 py-4 rounded-full font-bold text-xl">حاول مرة أخرى</button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
