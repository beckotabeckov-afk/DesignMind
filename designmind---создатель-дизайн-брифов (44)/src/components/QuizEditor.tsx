
import React, { useState } from 'react';
import { QuizStep, QuizAnswer } from './types';

interface Props {
  steps: QuizStep[];
  quizName: string;
  onRename: (name: string) => void;
  onSave: (newSteps: QuizStep[]) => void;
  onExit: () => void;
  onExport: () => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const resizeImage = (base64Str: string, maxWidth = 1024): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      if (width > maxWidth) {
        height *= maxWidth / width;
        width = maxWidth;
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
  });
};

const QuizEditor: React.FC<Props> = ({ steps, quizName, onRename, onSave, onExit, onExport, onImport }) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [stepToDelete, setStepToDelete] = useState<string | null>(null);
  const [editingNumber, setEditingNumber] = useState<{index: number, value: string} | null>(null);

  const updateStep = (id: string, updates: Partial<QuizStep>) => {
    onSave(steps.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const addStep = () => {
    onSave([...steps, { id: `step_${Date.now()}`, title: 'Новый раздел', question: 'Ваш вопрос?', options: [{ id: `opt_${Date.now()}`, label: 'Вариант 1' }] }]);
  };

  const duplicateStep = (index: number) => {
    const stepToCopy = steps[index];
    const newStep = {
      ...JSON.parse(JSON.stringify(stepToCopy)),
      id: `step_copy_${Date.now()}`,
      title: `${stepToCopy.title} (копия)`
    };
    const newSteps = [...steps];
    newSteps.splice(index + 1, 0, newStep);
    onSave(newSteps);
  };

  const updateOption = (stepId: string, optId: string, updates: Partial<QuizAnswer>) => {
    onSave(steps.map(s => s.id === stepId ? { ...s, options: s.options.map(o => o.id === optId ? { ...o, ...updates } : o) } : s));
  };

  const handleManualMove = (currentIndex: number, newPosStr: string) => {
    let targetIndex = parseInt(newPosStr, 10) - 1;
    if (isNaN(targetIndex) || targetIndex < 0) { setEditingNumber(null); return; }
    if (targetIndex >= steps.length) targetIndex = steps.length - 1;
    const newSteps = [...steps];
    const [movedItem] = newSteps.splice(currentIndex, 1);
    newSteps.splice(targetIndex, 0, movedItem);
    onSave(newSteps);
    setEditingNumber(null);
  };

  return (
    <>
      {stepToDelete && (
        <div className="fixed inset-0 z-[999999] flex items-center justify-center p-6 bg-[#1A1A1A]/90 backdrop-blur-xl animate-fade-in">
          <div className="bg-white rounded-[3.5rem] p-14 max-w-sm w-full shadow-2xl text-center space-y-8">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-4xl mx-auto">🗑️</div>
            <h3 className="text-3xl font-bold text-[#2C3E50] serif">Удалить раздел?</h3>
            <div className="flex flex-col gap-4">
              <button onClick={() => { onSave(steps.filter(s => s.id !== stepToDelete)); setStepToDelete(null); }} className="py-5 rounded-2xl bg-red-500 text-white font-black text-[11px] uppercase tracking-widest hover:bg-red-600 transition-all">Да, удалить</button>
              <button onClick={() => setStepToDelete(null)} className="py-5 rounded-2xl bg-gray-100 text-[#2C3E50] font-black text-[11px] uppercase tracking-widest">Отмена</button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-12 pb-40">
        <div className="flex flex-wrap gap-8 justify-between items-center bg-white p-10 rounded-[3rem] border border-[#E8E2D9] shadow-sm">
          <div className="flex-1 min-w-[300px]">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Название квиза</label>
            <input value={quizName} onChange={(e) => onRename(e.target.value)} className="text-4xl md:text-5xl font-bold text-[#2C3E50] serif bg-transparent outline-none w-full focus:border-orange-400" />
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={onExport} className="bg-gray-50 text-[#2C3E50] px-6 py-3 rounded-full font-bold text-[10px] uppercase border border-gray-100 hover:bg-gray-100">Экспорт</button>
            <label className="bg-[#E8F1FF] text-[#3B82F6] px-6 py-3 rounded-full font-bold text-[10px] uppercase cursor-pointer">
              Импорт <input type="file" accept=".json" className="hidden" onChange={onImport} />
            </label>
            <button onClick={onExit} className="bg-[#2C3E50] text-white px-8 py-3 rounded-full font-bold text-[10px] uppercase shadow-xl hover:bg-black">Готово</button>
          </div>
        </div>

        <div className="grid gap-12">
          {steps.map((step, index) => (
            <div key={step.id} draggable onDragStart={() => setDraggedIndex(index)} onDragOver={(e) => { e.preventDefault(); setDragOverIndex(index); }} onDrop={() => {
              if (draggedIndex === null || draggedIndex === index) return;
              const newSteps = [...steps];
              const [draggedItem] = newSteps.splice(draggedIndex, 1);
              newSteps.splice(index, 0, draggedItem);
              onSave(newSteps);
              setDraggedIndex(null); setDragOverIndex(null);
            }} className={`bg-white p-10 rounded-[4rem] border-2 transition-all ${draggedIndex === index ? 'opacity-30' : 'border-[#E8E2D9]'} ${dragOverIndex === index ? 'border-orange-400 border-dashed' : 'hover:border-[#C5BCAD]'} relative shadow-sm`}>
              
              <div className="absolute top-8 right-8 flex gap-3">
                <button onClick={() => duplicateStep(index)} className="w-10 h-10 rounded-full bg-white border flex items-center justify-center text-gray-400 hover:text-blue-500 shadow-sm" title="Дублировать">📋</button>
                <button onClick={() => steps.length > 1 ? setStepToDelete(step.id) : alert("Минимум 1 шаг")} className="w-10 h-10 rounded-full bg-white border flex items-center justify-center text-gray-400 hover:text-red-500 shadow-sm">✕</button>
              </div>

              <div className="absolute -left-4 top-10 w-12 h-12 bg-[#2C3E50] text-white rounded-2xl flex items-center justify-center font-bold text-xl border-4 border-white shadow-lg cursor-move">
                <input type="text" value={editingNumber?.index === index ? editingNumber.value : index + 1} onFocus={() => setEditingNumber({index, value: (index + 1).toString()})} onChange={(e) => setEditingNumber({index, value: e.target.value})} onBlur={(e) => handleManualMove(index, e.target.value)} className="w-full h-full bg-transparent text-center outline-none" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 pl-10">
                <div className="md:col-span-1">
                  <label className="text-[9px] font-black uppercase text-gray-400">Внутренний ID/Заголовок</label>
                  <input value={step.title} onChange={e => updateStep(step.id, { title: e.target.value })} className="w-full p-4 bg-gray-50 rounded-xl outline-none focus:ring-2 ring-orange-100" />
                </div>
                <div className="md:col-span-1">
                  <label className="text-[9px] font-black uppercase text-gray-400">Тип шага / Переход</label>
                  <select value={step.nextStepId || ''} onChange={e => updateStep(step.id, { nextStepId: e.target.value || undefined })} className="w-full p-4 bg-gray-50 rounded-xl outline-none">
                    <option value="">По порядку</option>
                    {steps.filter(s => s.id !== step.id).map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
                    <option value="finish">🏆 Финиш</option>
                  </select>
                </div>
                <div className="md:col-span-2 flex items-end gap-6 pb-4">
                  <label className="flex items-center gap-2 cursor-pointer text-[10px] font-bold uppercase text-gray-400">
                    <input type="checkbox" checked={step.isMulti} onChange={e => updateStep(step.id, { isMulti: e.target.checked })} /> Мультивыбор
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-[10px] font-bold uppercase text-gray-400">
                    <input type="checkbox" checked={step.isText} onChange={e => updateStep(step.id, { isText: e.target.checked })} /> Текстовый ввод
                  </label>
                </div>
                <div className="md:col-span-4">
                  <label className="text-[9px] font-black uppercase text-gray-400">Вопрос для пользователя</label>
                  <input value={step.question} onChange={e => updateStep(step.id, { question: e.target.value })} className="w-full p-6 bg-white border border-gray-100 rounded-2xl text-2xl font-bold serif outline-none focus:border-orange-400" />
                </div>
              </div>

              {!step.isText && (
                <div className="space-y-4 pl-10">
                   {step.options.map(opt => (
                     <div key={opt.id} className="flex flex-wrap items-center gap-4 p-5 bg-gray-50/50 rounded-3xl border border-gray-100 group/opt">
                        <div className="w-16 h-16 bg-white rounded-2xl border-2 border-dashed flex items-center justify-center relative overflow-hidden shadow-sm flex-shrink-0">
                          {opt.image ? <img src={opt.image} className="w-full h-full object-cover" /> : <span className="text-xl">🖼️</span>}
                          <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = async (ev) => {
                                const compressed = await resizeImage(ev.target?.result as string);
                                updateOption(step.id, opt.id, { image: compressed });
                              };
                              reader.readAsDataURL(file);
                            }
                          }} />
                        </div>
                        <div className="flex-1 min-w-[200px] space-y-2">
                          <input value={opt.label} placeholder="Текст варианта" onChange={e => updateOption(step.id, opt.id, { label: e.target.value })} className="w-full bg-transparent font-bold outline-none border-b border-transparent focus:border-orange-200" />
                          <input value={opt.description || ''} placeholder="Описание или цена (необяз.)" onChange={e => updateOption(step.id, opt.id, { description: e.target.value })} className="w-full bg-transparent text-[10px] text-gray-400 font-medium outline-none" />
                        </div>
                        <button onClick={() => updateStep(step.id, { options: step.options.filter(o => o.id !== opt.id) })} className="text-gray-200 hover:text-red-500 transition-all p-2">✕</button>
                     </div>
                   ))}
                   <button onClick={() => updateStep(step.id, { options: [...step.options, { id: `opt_${Date.now()}`, label: 'Новый вариант' }] })} className="text-[10px] font-black uppercase tracking-widest text-orange-400 px-8 py-3 border border-orange-100 rounded-full hover:bg-orange-50">+ Добавить вариант</button>
                </div>
              )}
            </div>
          ))}
          <button onClick={addStep} className="w-full py-20 rounded-[4rem] border-4 border-dashed border-gray-100 text-gray-300 font-bold hover:border-[#2C3E50] hover:text-[#2C3E50] transition-all uppercase tracking-[0.3em] text-[11px] bg-white/50">
            + Добавить новый этап
          </button>
        </div>
      </div>
    </>
  );
};

export default QuizEditor;
