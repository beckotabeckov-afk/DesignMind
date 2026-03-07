
import React, { useState, useEffect, useRef } from 'react';
import { QuizStep as QuizStepType } from '../types';

interface Props {
  step: QuizStepType;
  onSelect: (answer: string | string[]) => void;
  currentValue?: string | string[];
  onImageUpload?: (stepId: string, optionId: string, imageData: string) => void;
  onBack?: () => void;
  canGoBack?: boolean;
}

const QuizStep: React.FC<Props> = ({ step, onSelect, currentValue, onImageUpload, onBack, canGoBack }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [textValue, setTextValue] = useState<string>('');
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  useEffect(() => {
    if (step.isText) {
      setTextValue(typeof currentValue === 'string' ? currentValue : '');
    } else {
      if (Array.isArray(currentValue)) {
        setSelectedIds(currentValue);
      } else if (currentValue) {
        setSelectedIds([currentValue]);
      } else {
        setSelectedIds([]);
      }
    }
  }, [step.id, currentValue]);

  const toggleOption = (label: string) => {
    if (step.isMulti) {
      setSelectedIds(prev => 
        prev.includes(label) ? prev.filter(i => i !== label) : [...prev, label]
      );
    } else {
      onSelect(label);
    }
  };

  const handleTextSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (textValue.trim()) {
      onSelect(textValue.trim());
    }
  };

  const isSelected = (label: string) => selectedIds.includes(label);

  return (
    <div className="animate-fade-in">
      {canGoBack && (
        <button onClick={onBack} className="flex items-center gap-2 text-gray-500 hover:text-[#2C3E50] mb-8 font-bold text-sm uppercase tracking-widest">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7"/></svg>
          Назад
        </button>
      )}
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <span className="h-1 w-12 bg-orange-400 rounded-full"></span>
          <h2 className="text-xs font-black uppercase tracking-[0.3em] text-[#8D7B68]">
            {step.title}
          </h2>
        </div>
        <h3 className="text-3xl md:text-5xl font-bold serif text-[#2C3E50] leading-tight">
          {step.question}
        </h3>
        {step.isMulti && !step.isText && (
          <p className="text-sm text-[#A0A0A0] mt-4 flex items-center gap-2 font-medium">
            <svg className="w-4 h-4 text-orange-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Выберите один или несколько вариантов
          </p>
        )}
      </div>

      {step.isText ? (
        <form onSubmit={handleTextSubmit} className="max-w-2xl">
          <div className="relative">
            <input
              autoFocus
              type="text"
              value={textValue}
              onChange={(e) => setTextValue(e.target.value)}
              placeholder="Введите название объекта..."
              className="w-full text-2xl md:text-4xl font-bold serif border-b-2 border-[#E8E2D9] py-6 bg-transparent outline-none focus:border-[#2C3E50] transition-all placeholder:text-[#E8E2D9] placeholder:font-light"
            />
            {textValue.trim() && (
              <button 
                type="button" 
                onClick={() => setTextValue('')}
                className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-gray-300 hover:text-[#2C3E50]"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            )}
          </div>
          <div className="mt-12">
            <button
              type="submit"
              disabled={!textValue.trim()}
              className={`w-full md:w-auto px-16 py-6 rounded-full font-bold text-lg transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-3
                ${textValue.trim() 
                  ? 'bg-[#2C3E50] text-white hover:bg-black' 
                  : 'bg-gray-100 text-gray-300 cursor-not-allowed'}
              `}
            >
              Продолжить
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
            </button>
          </div>
        </form>
      ) : (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {step.options.map((option) => (
            <div key={option.id} className="relative group">
              <button
                onClick={() => toggleOption(option.label)}
                className={`
                  w-full relative flex flex-col items-start p-5 md:p-6 rounded-[2.5rem] border-2 text-left transition-all duration-500
                  ${isSelected(option.label)
                    ? 'border-[#2C3E50] bg-[#2C3E50] text-white shadow-2xl scale-[1.02] z-10' 
                    : 'border-[#E8E2D9] bg-white text-[#4A453E] hover:border-[#C5BCAD] hover:shadow-lg'}
                `}
              >
                {option.image && (
                  <div className="w-full aspect-[4/3] mb-6 overflow-hidden rounded-[2rem] bg-[#F5F5F5] relative">
                    <img 
                      src={option.image} 
                      alt={option.label}
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                      loading="lazy"
                    />
                    <div className={`absolute inset-0 transition-opacity duration-500 ${isSelected(option.label) ? 'bg-[#2C3E50]/20' : 'bg-black/0'}`} />
                  </div>
                )}
                <div className="flex justify-between w-full items-start px-1">
                  <div className="flex-1">
                    <span className="text-lg md:text-xl font-bold mb-1 block leading-tight">{option.label}</span>
                    {option.description && (
                      <span className={`text-xs block font-medium leading-relaxed ${isSelected(option.label) ? 'text-gray-300' : 'text-gray-500'}`}>
                        {option.description}
                      </span>
                    )}
                  </div>
                  {step.isMulti && (
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0 ml-4 ${isSelected(option.label) ? 'bg-white border-white' : 'border-[#E8E2D9]'}`}>
                      {isSelected(option.label) && (
                        <svg className="w-4 h-4 text-[#2C3E50]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                  )}
                </div>
              </button>
            </div>
          ))}
        </div>
      )}

      {step.isMulti && !step.isText && (
        <div className="mt-16 mb-12 flex justify-center">
          <button
            disabled={selectedIds.length === 0}
            onClick={() => onSelect(selectedIds)}
            className={`w-full md:w-auto px-10 md:px-20 py-4 md:py-6 rounded-full font-bold text-lg transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-4
              ${selectedIds.length > 0 
                ? 'bg-[#2C3E50] text-white hover:bg-black' 
                : 'bg-gray-100 text-gray-300 cursor-not-allowed'}
            `}
          >
            Подтвердить выбор ({selectedIds.length})
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default QuizStep;
