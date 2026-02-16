
import React from 'react';
import { Question } from '../types';

interface Props {
  questions: Question[];
  onComplete: (answers: Record<string, number>) => void;
  title: string;
  description: string;
}

export const AssessmentStep: React.FC<Props> = ({ questions, onComplete, title, description }) => {
  const [answers, setAnswers] = React.useState<Record<string, number>>({});
  const [currentIdx, setCurrentIdx] = React.useState(0);

  const handleSelect = (score: number) => {
    const q = questions[currentIdx];
    const newAnswers = { ...answers, [q.id]: score };
    setAnswers(newAnswers);

    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      onComplete(newAnswers);
    }
  };

  const progress = ((currentIdx + 1) / questions.length) * 100;

  return (
    <div className="max-w-2xl mx-auto py-12 px-6">
      <div className="mb-8">
        <h2 className="text-3xl font-heading font-bold mb-2 text-indigo-400">{title}</h2>
        <p className="text-slate-400">{description}</p>
      </div>

      <div className="glass p-8 rounded-2xl mb-6">
        <div className="flex justify-between items-center mb-6">
          <span className="text-xs uppercase tracking-widest text-slate-500 font-bold">
            Question {currentIdx + 1} of {questions.length}
          </span>
          <div className="w-32 h-1 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-indigo-500 transition-all duration-300" 
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <h3 className="text-xl font-medium mb-8 leading-relaxed">
          {questions[currentIdx].text}
        </h3>

        <div className="space-y-4">
          {questions[currentIdx].options.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => handleSelect(opt.score)}
              className="w-full text-left p-5 rounded-xl border border-slate-700 hover:border-indigo-500 hover:bg-indigo-500/10 transition-all duration-200 group"
            >
              <span className="text-slate-300 group-hover:text-white">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
