
import React from 'react';

interface LifelinesProps {
  used: {
    fiftyFifty: boolean;
    phoneFriend: boolean;
    askAudience: boolean;
  };
  onUse: (type: 'fiftyFifty' | 'phoneFriend' | 'askAudience') => void;
  disabled: boolean;
}

const Lifelines: React.FC<LifelinesProps> = ({ used, onUse, disabled }) => {
  return (
    <div className="flex justify-center gap-4 mb-8">
      <button
        onClick={() => onUse('fiftyFifty')}
        disabled={disabled || used.fiftyFifty}
        className={`w-16 h-10 rounded-full border-2 border-blue-400 flex items-center justify-center font-bold transition-all ${
          used.fiftyFifty ? 'opacity-30 bg-gray-800' : 'bg-blue-900 hover:bg-blue-700 hover:scale-110 shadow-lg'
        }`}
        title="حذف إجابتين"
      >
        50:50
      </button>
      <button
        onClick={() => onUse('phoneFriend')}
        disabled={disabled || used.phoneFriend}
        className={`w-16 h-10 rounded-full border-2 border-blue-400 flex items-center justify-center font-bold transition-all ${
          used.phoneFriend ? 'opacity-30 bg-gray-800' : 'bg-blue-900 hover:bg-blue-700 hover:scale-110 shadow-lg'
        }`}
        title="اتصال بصديق"
      >
        📞
      </button>
      <button
        onClick={() => onUse('askAudience')}
        disabled={disabled || used.askAudience}
        className={`w-16 h-10 rounded-full border-2 border-blue-400 flex items-center justify-center font-bold transition-all ${
          used.askAudience ? 'opacity-30 bg-gray-800' : 'bg-blue-900 hover:bg-blue-700 hover:scale-110 shadow-lg'
        }`}
        title="مساعدة الجمهور"
      >
        👥
      </button>
    </div>
  );
};

export default Lifelines;
