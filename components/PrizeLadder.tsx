
import React from 'react';
import { PRIZES, SAFE_LEVELS } from '../types';

interface PrizeLadderProps {
  currentLevel: number;
}

const PrizeLadder: React.FC<PrizeLadderProps> = ({ currentLevel }) => {
  return (
    <div className="hidden lg:flex flex-col-reverse bg-[#020835] border-r-2 border-[#1a237e] p-4 w-64 h-full shadow-2xl">
      {PRIZES.map((prize, index) => {
        const isCurrent = index === currentLevel;
        const isSafe = SAFE_LEVELS.includes(index);
        
        return (
          <div 
            key={index}
            className={`flex justify-between items-center px-4 py-1 my-0.5 rounded transition-all duration-300 ${
              isCurrent ? 'bg-orange-500 scale-105 shadow-[0_0_15px_rgba(249,115,22,0.5)]' : ''
            }`}
          >
            <span className={`text-sm font-bold w-6 ${isCurrent ? 'text-white' : isSafe ? 'text-white' : 'text-orange-400'}`}>
              {index + 1}
            </span>
            <span className={`text-lg font-bold flex-1 text-left ${
              isCurrent ? 'text-white' : isSafe ? 'text-white' : 'text-orange-300'
            }`}>
              {prize} <span className="text-xs mr-1">ريال</span>
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default PrizeLadder;
