
import React from 'react';

interface QuestionCardProps {
  text: string;
  options: string[];
  onSelect: (index: number) => void;
  selectedAnswer: number | null;
  correctIndex: number | null;
  removedOptions: number[];
  disabled: boolean;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ 
  text, 
  options, 
  onSelect, 
  selectedAnswer, 
  correctIndex,
  removedOptions,
  disabled 
}) => {
  const labels = ['أ', 'ب', 'ج', 'د'];

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center">
      {/* Question Box */}
      <div className="relative w-full mb-12">
        <div className="diamond-shape bg-[#020b4d] border-2 border-[#1a237e] p-8 text-center shadow-2xl relative z-10 min-h-[120px] flex items-center justify-center">
          <h2 className="text-2xl md:text-3xl font-bold leading-relaxed">{text}</h2>
        </div>
        <div className="absolute top-1/2 left-[-20px] right-[-20px] h-0.5 bg-blue-500/50 -z-0"></div>
      </div>

      {/* Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 w-full">
        {options.map((option, index) => {
          const isRemoved = removedOptions.includes(index);
          const isSelected = selectedAnswer === index;
          const isCorrect = correctIndex !== null && index === correctIndex;
          const isWrong = correctIndex !== null && isSelected && index !== correctIndex;

          let bgClass = "bg-[#020b4d]";
          if (isSelected && correctIndex === null) bgClass = "selected-answer";
          if (isCorrect) bgClass = "correct-answer";
          if (isWrong) bgClass = "wrong-answer";

          return (
            <div key={index} className="relative group">
              <button
                disabled={disabled || isRemoved || selectedAnswer !== null}
                onClick={() => onSelect(index)}
                className={`w-full diamond-shape border-2 border-[#1a237e] p-4 text-right transition-all duration-300 relative z-10 flex items-center min-h-[60px] ${bgClass} ${
                  isRemoved ? 'opacity-0 cursor-default' : 'hover:border-orange-400 group-hover:scale-105'
                }`}
              >
                <span className="text-orange-400 font-black ml-4 text-xl">{labels[index]}:</span>
                <span className="text-lg md:text-xl flex-1">{option}</span>
              </button>
              {!isRemoved && (
                <div className="absolute top-1/2 left-[-30px] right-[-30px] h-0.5 bg-blue-500/30 -z-0"></div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default QuestionCard;
