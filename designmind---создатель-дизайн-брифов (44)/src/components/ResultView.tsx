
import React, { useState } from 'react';
import { DesignResult } from './types';

interface Props {
  result: DesignResult;
  onRestart: () => void;
}

const ResultView: React.FC<Props> = ({ result, onRestart }) => {
  const [copied, setCopied] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result.technicalAssignment);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const VisualCard = ({ url, title, type }: { url?: string, title: string, type: string }) => (
    <div className="bg-[#1A1A1A] rounded-[4rem] p-10 md:p-16 text-white overflow-hidden shadow-2xl bg-dark-print relative mb-12 avoid-break">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-8 order-2 lg:order-1">
          <div className="space-y-4">
            <span className="text-orange-400 font-bold tracking-[0.4em] text-[9px] uppercase opacity-70">{type}</span>
            <h3 className="text-3xl md:text-5xl font-bold serif leading-tight italic">
              {title}
            </h3>
          </div>
          <div className="h-px w-20 bg-white/20"></div>
          <p className="text-sm text-white/40 font-light leading-relaxed max-w-xs">
            {type.includes('МУДБОРД') 
              ? 'Коллаж отобранных материалов и текстур для тактильного восприятия концепции.' 
              : 'Фотореалистичная визуализация, демонстрирующая объемно-планировочное решение и атмосферу.'}
          </p>
        </div>
        
        <div className="order-1 lg:order-2 relative">
          {url ? (
            <div className="rounded-[3rem] overflow-hidden shadow-2xl border border-white/5 group">
              <img src={url} alt={title} className="w-full h-auto transform transition-transform duration-[3s] group-hover:scale-105" />
            </div>
          ) : (
            <div className="aspect-video bg-white/5 rounded-[3rem] flex flex-col items-center justify-center border border-white/5 space-y-4">
              <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              <p className="text-white/20 italic tracking-widest text-[10px] uppercase">Rendering Concept...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto py-20 px-4 md:px-6 animate-fade-in space-y-24 print:space-y-0 print:py-0">
      <style>{`
        @media print {
          @page { margin: 15mm; size: a4; }
          body { background: white !important; margin: 0; padding: 0; color: #000; -webkit-print-color-adjust: exact; }
          .no-print { display: none !important; }
          .print-break { page-break-before: always; break-before: page; padding-top: 15mm !important; }
          .print-break:first-of-type { page-break-before: auto; break-before: auto; padding-top: 0 !important; }
          .avoid-break { page-break-inside: avoid; break-inside: avoid; display: block; }
          h1, h2, h3 { page-break-after: avoid; break-after: avoid; }
          img { max-width: 100%; height: auto; page-break-inside: avoid; border-radius: 12px !important; }
          .bg-dark-print { background-color: #1a1a1a !important; color: white !important; border-radius: 40px !important; padding: 40px !important; }
          .technical-brief-content { font-size: 11pt; line-height: 1.6; color: #333 !important; }
        }
      `}</style>

      {/* TITLES */}
      <header className="text-center space-y-8 avoid-break">
        <button onClick={() => window.location.href = '/'} className="no-print absolute top-8 left-8 text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 hover:text-[#2C3E50] transition-all">← На главную</button>
        <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full border border-[#2C3E50]/10 text-[#2C3E50] text-[10px] font-black uppercase tracking-[0.5em] mb-4 no-print">
          <span className="w-2 h-2 rounded-full bg-orange-400"></span>
          AI Architectural Portfolio
        </div>
        <h1 className="text-6xl md:text-9xl font-bold serif text-[#2C3E50] leading-none tracking-tighter">
          Design <span className="italic font-light">Suite</span>
        </h1>
        <p className="text-gray-400 max-w-2xl mx-auto text-lg font-light leading-relaxed uppercase tracking-[0.3em] pt-4">
          Комплексная концепция Вашего будущего дома
        </p>
      </header>

      {/* VISUAL SECTIONS */}
      <div className="space-y-8 print-break">
        <VisualCard 
          url={result.moodboardImageUrl} 
          title={`Материалы: ${result.moodboardDescription}`} 
          type="ОБЩИЙ МУДБОРД МАТЕРИАЛОВ" 
        />
        <VisualCard 
          url={result.interiorVisualUrl} 
          title="Визуализация интерьера" 
          type="ИНТЕРЬЕР (ЖИЛАЯ ЗОНА)" 
        />
        <VisualCard 
          url={result.bathroomVisualUrl} 
          title="Визуализация санузла" 
          type="ИНТЕРЬЕР (САНУЗЕЛ)" 
        />
        <VisualCard 
          url={result.bathroomMoodboardUrl} 
          title="Материалы санузла" 
          type="МУДБОРД МАТЕРИАЛОВ САНУЗЛА" 
        />
      </div>

      {/* REFERENCES */}
      <section className="print-break py-10">
        <div className="flex items-center gap-10 mb-16 avoid-break">
          <h2 className="text-[10px] font-black text-[#2C3E50] uppercase tracking-[0.5em] whitespace-nowrap">Your Selection</h2>
          <div className="h-px bg-[#E8E2D9] flex-1"></div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
          {result.choices.map((choice, idx) => (
            <div key={idx} className="group avoid-break">
              <div className="aspect-square rounded-[2rem] overflow-hidden mb-4 bg-white border border-[#E8E2D9] shadow-sm transition-all group-hover:shadow-lg">
                {choice.image ? (
                  <img src={choice.image} alt={choice.label} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl bg-gray-50 opacity-30">🏛️</div>
                )}
              </div>
              <p className="text-[8px] font-black uppercase tracking-widest text-orange-500/80 mb-1">{choice.stepTitle}</p>
              <p className="text-sm font-bold text-[#2C3E50] serif">{choice.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TECHNICAL BRIEF */}
      <section className="print-break bg-white rounded-[4rem] p-12 md:p-24 border border-[#E8E2D9] shadow-sm print:border-none print:p-0">
        <div className="max-w-3xl mx-auto technical-brief-content relative">
          <button 
            onClick={copyToClipboard}
            className="no-print absolute top-0 right-0 bg-gray-50 text-[#2C3E50] px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-widest hover:bg-[#2C3E50] hover:text-white transition-all"
          >
            {copied ? 'Готово' : 'Копировать ТЗ'}
          </button>
          
          <header className="mb-16 avoid-break">
            <h2 className="text-5xl md:text-8xl font-bold serif text-[#2C3E50] mb-6 tracking-tighter">Brief</h2>
            <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.4em]">Expert Project Documentation</p>
          </header>

          <div className="prose prose-stone prose-xl max-w-none text-[#2C3E50]">
            {result.technicalAssignment.split('\n\n').map((paragraph, idx) => {
              const lines = paragraph.split('\n');
              return (
                <div key={idx} className="mb-10 avoid-break">
                  {lines.map((line, lineIdx) => {
                    const trimmed = line.trim();
                    if (trimmed.startsWith('# ')) {
                      return <h1 key={lineIdx} className="text-4xl md:text-6xl font-bold text-[#2C3E50] mt-16 mb-10 serif leading-tight">{trimmed.replace('# ', '')}</h1>;
                    }
                    if (trimmed.startsWith('## ')) {
                      return <h2 key={lineIdx} className="text-2xl md:text-4xl font-bold text-[#2C3E50] mt-14 mb-8 border-b border-gray-100 pb-4 serif italic">{trimmed.replace('## ', '')}</h2>;
                    }
                    if (trimmed.startsWith('### ')) {
                      return <h3 key={lineIdx} className="text-base md:text-lg font-black text-[#2C3E50] mt-10 mb-6 uppercase tracking-[0.2em]">{trimmed.replace('### ', '')}</h3>;
                    }
                    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                      return (
                        <div key={lineIdx} className="flex items-start gap-6 mb-4 pl-2">
                          <span className="mt-2.5 w-2 h-2 rounded-full bg-orange-400 flex-shrink-0"></span>
                          <span className="text-lg md:text-xl leading-relaxed font-light">{trimmed.replace(/^[-*]\s/, '')}</span>
                        </div>
                      );
                    }
                    if (trimmed === '') return null;
                    return <p key={lineIdx} className="mb-4 text-lg md:text-xl leading-relaxed text-gray-600 font-light">{line}</p>;
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER ACTIONS */}
      <footer className="flex flex-col md:flex-row items-center justify-center gap-8 pt-10 pb-40 no-print">
        <button
          onClick={handlePrint}
          className="group w-full md:w-auto px-12 py-6 border-2 border-[#2C3E50] text-[#2C3E50] rounded-full font-bold hover:bg-[#2C3E50] hover:text-white transition-all flex items-center justify-center gap-6 shadow-xl"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
          Экспорт в PDF
        </button>
        <button
          onClick={onRestart}
          className="w-full md:w-auto px-12 py-6 bg-[#2C3E50] text-white rounded-full font-bold hover:bg-black transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-6"
        >
          <span className="text-xl">+</span>
          Новый проект
        </button>
      </footer>
    </div>
  );
};

export default ResultView;
