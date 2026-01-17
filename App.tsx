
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
  const [showModal, setShowModal] = useState<'phone' | 'audience' | 'win' | 'lose' | 'withdraw' | 'ladder' | null>(null);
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

    // Suspense delay
    setTimeout(() => {
      if (index === currentQuestion?.correctIndex) {
        if (gameState.currentLevel === 14) {
          setGameState(prev => ({ ...prev, isGameOver: true, hasWon: true, status: 'idle' }));
          setShowModal('win');
        } else {
          setGameState(prev => ({ ...prev, status: 'next_level' }));
          setTimeout(() => {
            setGameState(prev => {
              const nextLevel = prev.currentLevel + 1;
              fetchNextQuestion(nextLevel);
              return { ...prev, currentLevel: nextLevel };
            });
          }, 2000);
        }
      } else {
        setGameState(prev => ({ ...prev, isGameOver: true, status: 'idle' }));
        setShowModal('lose');
      }
    }, 2500);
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

  const handleWithdraw = () => {
    if (gameState.currentLevel === 0) return;
    setGameState(prev => ({ ...prev, isGameOver: true, status: 'idle' }));
    setShowModal('withdraw');
  };

  const getCurrentPrize = () => {
    if (gameState.hasWon) return PRIZES[14];
    if (gameState.currentLevel === 0) return "0";
    
    // For Lose: calculate last safe prize
    let lastSafeIndex = -1;
    for (const safe of SAFE_LEVELS) {
      if (gameState.currentLevel > safe) {
        lastSafeIndex = safe;
      }
    }
    return lastSafeIndex >= 0 ? PRIZES[lastSafeIndex] : "0";
  };

  const getWithdrawPrize = () => {
    return PRIZES[gameState.currentLevel - 1] || "0";
  };

  if (gameState.status === 'idle' && !gameState.isGameOver) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#0a1445] via-[#02041d] to-[#000000]">
        <div className="w-64 h-64 mb-8 relative animate-pulse">
          <div className="absolute inset-0 bg-blue-500 rounded-full opacity-20 blur-3xl"></div>
          <img src="https://upload.wikimedia.org/wikipedia/en/2/23/Who_Wants_to_be_a_Millionaire_Logo.png" alt="Millionaire Logo" className="w-full h-full relative z-10" />
        </div>
        <h1 className="text-5xl md:text-7xl font-black mb-8 text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-400 to-yellow-700 drop-shadow-[0_2px_10px_rgba(255,215,0,0.5)] text-center">
          من سيربح المليون؟
        </h1>
        <p className="text-xl text-blue-300 mb-12 text-center max-w-md">
          استعد لتجربة ثقافية حماسية مع جورج قرداحي والذكاء الاصطناعي
        </p>
        <button 
          onClick={startGame}
          className="bg-gradient-to-b from-blue-700 to-blue-900 hover:from-blue-600 hover:to-blue-800 text-white font-bold py-5 px-16 rounded-full border-4 border-yellow-500/50 text-3xl transition-all hover:scale-110 shadow-[0_0_30px_rgba(255,215,0,0.3)] group"
        >
          <span className="group-hover:tracking-widest transition-all">ابدأ المشوار</span>
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-row bg-[#01041d] text-white overflow-hidden font-['Tajawal'] select-none">
      <PrizeLadder currentLevel={gameState.currentLevel} />
      
      <main className="flex-1 flex flex-col p-4 md:p-8 relative">
        {/* Header Info */}
        <div className="flex justify-between items-center mb-6 gap-2">
          <div className="bg-[#020b4d] border border-blue-400/50 px-4 md:px-8 py-2 rounded-full shadow-lg flex items-center">
            <span className="text-orange-400 font-bold ml-2 text-sm md:text-base">السؤال:</span>
            <span className="text-xl font-black">{gameState.currentLevel + 1}</span>
          </div>

          <button 
            onClick={() => setShowModal('ladder')}
            className="lg:hidden bg-blue-900/50 border border-blue-400 px-4 py-2 rounded-full text-sm font-bold"
          >
            سلم الجوائز
          </button>

          <div className="bg-[#020b4d] border border-blue-400/50 px-4 md:px-8 py-2 rounded-full shadow-lg flex items-center">
            <span className="text-orange-400 font-bold ml-2 text-sm md:text-base">الجائزة:</span>
            <span className="text-xl font-black text-yellow-400">{PRIZES[gameState.currentLevel]} <span className="text-xs">ريال</span></span>
          </div>
        </div>

        <Lifelines 
          used={gameState.usedLifelines} 
          onUse={useLifeline} 
          disabled={gameState.status !== 'playing' || loading} 
        />

        <div className="flex-1 flex flex-col items-center justify-center">
          {loading ? (
            <div className="flex flex-col items-center animate-pulse">
              <div className="w-20 h-20 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mb-6 shadow-[0_0_20px_rgba(255,215,0,0.3)]"></div>
              <p className="text-2xl font-bold text-blue-200 tracking-wider">جاري التنسيق مع الأستاذ جورج...</p>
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

        {/* Action Buttons */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={handleWithdraw}
            disabled={gameState.status !== 'playing' || gameState.currentLevel === 0}
            className={`px-10 py-3 rounded-full border-2 border-red-500 font-bold text-xl transition-all ${
              gameState.status === 'playing' && gameState.currentLevel > 0 
                ? 'bg-red-900/30 hover:bg-red-800 text-white cursor-pointer hover:scale-105' 
                : 'opacity-30 grayscale cursor-not-allowed'
            }`}
          >
            انسحاب
          </button>
        </div>

        {/* Modals */}
        {showModal && (
          <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-gradient-to-b from-[#0a1445] to-[#020b4d] border-2 border-blue-400 rounded-3xl p-6 md:p-10 max-w-lg w-full text-center shadow-[0_0_100px_rgba(37,99,235,0.4)] relative">
              
              {showModal === 'ladder' && (
                <div className="max-h-[80vh] overflow-y-auto custom-scrollbar">
                  <h3 className="text-2xl font-bold mb-4 text-yellow-400">سلم الجوائز</h3>
                  <div className="flex flex-col gap-1">
                    {[...PRIZES].reverse().map((p, i) => {
                      const idx = 14 - i;
                      const isCurrent = idx === gameState.currentLevel;
                      const isSafe = SAFE_LEVELS.includes(idx);
                      return (
                        <div key={idx} className={`flex justify-between p-2 rounded ${isCurrent ? 'bg-orange-500' : isSafe ? 'text-white font-bold' : 'text-orange-300'}`}>
                          <span>{idx + 1}</span>
                          <span>{p} ريال</span>
                        </div>
                      );
                    })}
                  </div>
                  <button onClick={() => setShowModal(null)} className="mt-6 w-full bg-blue-600 py-2 rounded-full font-bold">إغلاق</button>
                </div>
              )}

              {showModal === 'phone' && (
                <>
                  <div className="w-20 h-20 bg-blue-500 rounded-full mx-auto mb-6 flex items-center justify-center text-4xl shadow-lg border-2 border-yellow-400">📞</div>
                  <h3 className="text-3xl font-bold mb-6 text-orange-400">رأي الصديق</h3>
                  <div className="bg-blue-900/80 p-8 rounded-2xl border border-blue-500 mb-8 italic text-xl leading-relaxed text-blue-50 shadow-inner">
                    "{modalContent}"
                  </div>
                  <button onClick={() => setShowModal(null)} className="bg-yellow-600 hover:bg-yellow-500 px-12 py-3 rounded-full font-bold text-lg shadow-lg">شكراً لك</button>
                </>
              )}

              {showModal === 'audience' && (
                <>
                  <h3 className="text-3xl font-bold mb-6 text-orange-400">نتائج تصويت الجمهور</h3>
                  <div className="h-64 mb-8 bg-blue-900/30 rounded-xl p-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={modalContent}>
                        <XAxis dataKey="name" stroke="#60a5fa" fontSize={18} fontWeight="bold" />
                        <YAxis hide />
                        <Tooltip contentStyle={{backgroundColor: '#020b4d', borderColor: '#3b82f6', borderRadius: '10px'}} />
                        <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                          {modalContent.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={index === currentQuestion?.correctIndex ? '#22c55e' : '#3b82f6'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <button onClick={() => setShowModal(null)} className="bg-blue-600 hover:bg-blue-500 px-12 py-3 rounded-full font-bold text-lg shadow-lg">العودة للسؤال</button>
                </>
              )}

              {showModal === 'win' && (
                <div className="animate-in zoom-in duration-500">
                  <div className="text-8xl mb-6">🏆</div>
                  <h3 className="text-5xl font-black mb-6 text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-500 to-yellow-200">ألف مبروك!</h3>
                  <p className="text-3xl mb-10 font-bold">لقد أصبحت مليونيراً وفزت بـ <span className="text-yellow-400">1,000,000 ريال!</span></p>
                  <button onClick={() => window.location.reload()} className="bg-gradient-to-r from-yellow-600 to-yellow-400 hover:scale-110 px-16 py-4 rounded-full font-black text-2xl shadow-xl text-blue-900 transition-all">العب مرة أخرى</button>
                </div>
              )}

              {showModal === 'lose' && (
                <div className="animate-in fade-in duration-300">
                  <div className="text-6xl mb-6">😔</div>
                  <h3 className="text-4xl font-black mb-6 text-red-500">خسارة للأسف!</h3>
                  <p className="text-2xl mb-4">الإجابة الصحيحة كانت: <span className="text-green-400 font-bold">{currentQuestion?.options[currentQuestion?.correctIndex]}</span></p>
                  <div className="bg-red-950/40 p-6 rounded-2xl mb-10 border border-red-900/50">
                    <p className="text-xl mb-2 text-gray-300">لقد غادرتنا ومعك رصيد:</p>
                    <p className="text-4xl font-black text-yellow-400">{getCurrentPrize()} ريال</p>
                  </div>
                  <button onClick={() => window.location.reload()} className="bg-blue-600 hover:bg-blue-500 px-16 py-4 rounded-full font-bold text-2xl shadow-lg transition-transform hover:scale-105">حاول مجدداً</button>
                </div>
              )}

              {showModal === 'withdraw' && (
                <div className="animate-in scale-in duration-300">
                  <h3 className="text-4xl font-black mb-6 text-yellow-500">قرار حكيم!</h3>
                  <p className="text-2xl mb-4">لقد قررت الانسحاب والحفاظ على أرباحك.</p>
                  <div className="bg-yellow-950/30 p-8 rounded-3xl mb-10 border border-yellow-700/30">
                    <p className="text-xl mb-2 text-gray-300">رصيدك النهائي هو:</p>
                    <p className="text-5xl font-black text-yellow-400">{getWithdrawPrize()} ريال</p>
                  </div>
                  <button onClick={() => window.location.reload()} className="bg-blue-600 hover:bg-blue-500 px-16 py-4 rounded-full font-bold text-2xl transition-all hover:scale-105">العودة للرئيسية</button>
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
