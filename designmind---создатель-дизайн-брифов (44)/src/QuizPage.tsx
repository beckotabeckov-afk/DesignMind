
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import JSZip from 'jszip';
import { QUIZ_STEPS as DEFAULT_STEPS } from '../constants';
import { UserSelections, DesignResult, QuizStep as QuizStepType, ChoiceSummary, QuizProject } from '../types';
import { generateResult } from '../gemini';
import QuizStep from './components/QuizStep';
import ResultView from './components/ResultView';
import QuizEditor from './components/QuizEditor';

const DB_NAME = 'DesignMindDB_v7';
const STORE_NAME = 'projects';

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
  interface Window {
    aistudio?: AIStudio;
  }
}

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const saveProjectsToDB = async (projects: QuizProject[]) => {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  const store = tx.objectStore(STORE_NAME);
  await new Promise<void>((resolve) => {
    const clearRequest = store.clear();
    clearRequest.onsuccess = () => resolve();
  });
  for (const p of projects) {
    store.put(p);
  }
  return new Promise((resolve) => { tx.oncomplete = () => resolve(true); });
};

const loadProjectsFromDB = async (): Promise<QuizProject[]> => {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, 'readonly');
  const store = tx.objectStore(STORE_NAME);
  const request = store.getAll();
  return new Promise((resolve) => { request.onsuccess = () => resolve(request.result || []); });
};

const QuizPage: React.FC = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<QuizProject[]>([]);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [currentStepId, setCurrentStepId] = useState<string>('');
  const [history, setHistory] = useState<string[]>([]);
  const [selections, setSelections] = useState<UserSelections>({});
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [result, setResult] = useState<DesignResult | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [toast, setToast] = useState<{msg: string, type: 'success' | 'error'} | null>(null);
  const [hasApiKey, setHasApiKey] = useState<boolean>(true);

  useEffect(() => {
    const init = async () => {
      if (window.aistudio) {
        const keySelected = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(keySelected);
      }
      const saved = await loadProjectsFromDB();
      if (saved.length === 0) {
        const defaultProj = [{
          id: 'default',
          name: 'Базовый интерьерный квиз',
          createdAt: Date.now(),
          steps: DEFAULT_STEPS
        }];
        setProjects(defaultProj);
        await saveProjectsToDB(defaultProj);
      } else {
        setProjects(saved.sort((a, b) => b.createdAt - a.createdAt));
      }
    };
    init();
  }, []);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSelectApiKey = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  const syncProjects = async (updated: QuizProject[]) => {
    setProjects(updated);
    await saveProjectsToDB(updated);
  };

  const createNewQuiz = async () => {
    const newProject: QuizProject = {
      id: `proj_${Date.now()}`,
      name: `Новый проект`,
      createdAt: Date.now(),
      steps: DEFAULT_STEPS
    };
    const updated = [newProject, ...projects];
    await syncProjects(updated);
    setCurrentProjectId(newProject.id);
    setCurrentStepId(newProject.steps[0].id);
    setSelections({});
    setResult(null);
    setIsEditMode(true);
  };

  const duplicateProject = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const source = projects.find(p => p.id === id);
    if (!source) return;
    const clone: QuizProject = {
      ...JSON.parse(JSON.stringify(source)),
      id: `proj_copy_${Date.now()}`,
      name: `${source.name} (Копия)`,
      createdAt: Date.now()
    };
    const updated = [clone, ...projects];
    await syncProjects(updated);
    showToast('Квиз продублирован');
  };

  const deleteProject = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Вы уверены, что хотите удалить этот квиз?')) {
      const updated = projects.filter(p => p.id !== id);
      await syncProjects(updated);
      showToast('Проект удален');
    }
  };

  const handleSelect = (value: string | string[]) => {
    if (!activeProject) return;
    const currentStep = activeProject.steps.find(s => s.id === currentStepId);
    if (!currentStep) return;

    const updatedSelections = { ...selections, [currentStepId]: value };
    setSelections(updatedSelections);
    setHistory([...history, currentStepId]);

    let nextId: string | undefined;
    if (!currentStep.isMulti && !currentStep.isText) {
      const chosenOption = currentStep.options.find(o => o.label === value);
      nextId = chosenOption?.nextStepId;
    }
    if (!nextId && currentStep.nextStepId) nextId = currentStep.nextStepId;
    if (!nextId) {
      const idx = activeProject.steps.findIndex(s => s.id === currentStepId);
      nextId = idx < activeProject.steps.length - 1 ? activeProject.steps[idx + 1].id : 'finish';
    }

    if (nextId === 'finish') {
      processFinalResult(updatedSelections);
    } else {
      setCurrentStepId(nextId);
    }
  };

  const handleBack = () => {
    if (history.length === 0) return;
    const prevId = history[history.length - 1];
    setHistory(history.slice(0, -1));
    setCurrentStepId(prevId);
  };

  const processFinalResult = async (finalSelections: UserSelections) => {
    alert("processFinalResult called");
    if (!activeProject) {
      alert("processFinalResult: activeProject is null");
      return;
    }
    setLoading(true);
    setLoadingStage('Анализ архитектурных предпочтений...');
    setTimeout(() => setLoadingStage('Синтез концепции в ИИ...'), 4000);
    setTimeout(() => setLoadingStage('Рендеринг визуального мудборда...'), 10000);
    
    try {
      alert("processFinalResult: starting generation");
      const choicesSummary: ChoiceSummary[] = activeProject.steps
        .filter(step => finalSelections[step.id])
        .map(step => {
          const val = finalSelections[step.id];
          const labels = Array.isArray(val) ? val : [val];
          if (step.isText) return { stepTitle: step.title, label: labels.join(', ') };
          const opt = step.options.find(o => labels.includes(o.label));
          return { stepTitle: step.title, label: labels.join(', '), image: opt?.image };
        });

      const data = await generateResult(finalSelections, choicesSummary);
      alert("processFinalResult: generation success");
      setResult(data);
    } catch (err: any) {
      alert("processFinalResult: error " + err.message);
      if (err.message?.includes("Requested entity was not found")) {
        setHasApiKey(false);
        showToast('Нужен платный API-ключ', 'error');
      } else {
        showToast('Ошибка: ' + err.message, 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const activeProject = projects.find(p => p.id === currentProjectId);
  const currentStepData = activeProject?.steps.find(s => s.id === currentStepId);
  const progress = activeProject ? ((activeProject.steps.findIndex(s => s.id === currentStepId) + 1) / activeProject.steps.length) * 100 : 0;

  if (!hasApiKey) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6 text-center space-y-8 animate-fade-in">
        <div className="w-24 h-24 bg-orange-50 text-orange-400 rounded-full flex items-center justify-center text-4xl shadow-sm mb-4">🔑</div>
        <h1 className="text-4xl md:text-6xl font-bold serif text-[#2C3E50]">DesignMind Pro</h1>
        <p className="max-w-md text-gray-500 font-light leading-relaxed">Для работы с искусственным интеллектом выберите API-ключ из оплаченного Google Cloud проекта.</p>
        <button onClick={handleSelectApiKey} className="bg-[#2C3E50] text-white px-12 py-6 rounded-full font-bold shadow-2xl hover:bg-black transition-all">Активировать доступ</button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6">
        <div className="w-20 h-20 border-t-4 border-orange-400 border-solid rounded-full animate-spin mb-10"></div>
        <h2 className="text-2xl font-bold text-[#2C3E50] serif animate-pulse text-center max-w-lg">{loadingStage}</h2>
      </div>
    );
  }

  if (result) return <ResultView result={result} onRestart={() => {setResult(null); setCurrentProjectId(null);}} />;

  if (!currentProjectId) {
    return (
      <div className="min-h-screen bg-[#fafafa] p-6 md:p-12">
        {toast && <div className={`fixed top-8 left-1/2 -translate-x-1/2 px-8 py-4 rounded-full font-bold shadow-2xl z-[100] animate-fade-in ${toast.type === 'success' ? 'bg-[#2C3E50] text-white' : 'bg-red-500 text-white'}`}>{toast.msg}</div>}
        <div className="max-w-6xl mx-auto">
          <header className="mb-20 flex flex-col md:flex-row justify-between items-start md:items-end gap-10">
            <div className="space-y-4">
              <h1 className="text-7xl md:text-9xl font-bold serif text-[#2C3E50] tracking-tight">Design<span className="italic font-light">Mind</span></h1>
              <p className="text-gray-400 uppercase tracking-[0.5em] text-[10px] font-black opacity-60">Architectural Engine v7.0</p>
            </div>
            <div className="flex gap-4">
              <button onClick={() => navigate('/')} className="bg-gray-100 text-[#2C3E50] px-10 py-6 rounded-full font-bold hover:bg-gray-200 transition-all">Главная</button>
              <button onClick={createNewQuiz} className="bg-[#2C3E50] text-white px-14 py-6 rounded-full font-bold shadow-2xl hover:bg-black transition-all flex items-center gap-4 active:scale-95">
                <span>+ Новый квиз</span>
              </button>
            </div>
          </header>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {projects.map(proj => (
              <div key={proj.id} onClick={() => { setCurrentProjectId(proj.id); setCurrentStepId(proj.steps[0].id); setSelections({}); setResult(null); setIsEditMode(false); }} className="group bg-white p-12 rounded-[4rem] border border-[#E8E2D9] hover:border-[#2C3E50] cursor-pointer transition-all hover:shadow-[0_40px_80px_-20px_rgba(44,62,80,0.15)] relative overflow-hidden flex flex-col min-h-[380px]">
                <div className="absolute top-10 right-10 flex gap-3 opacity-0 group-hover:opacity-100 transition-all">
                  <button onClick={(e) => duplicateProject(proj.id, e)} className="w-10 h-10 rounded-full bg-white border border-gray-100 text-gray-400 hover:text-blue-500 flex items-center justify-center shadow-sm">📋</button>
                  <button onClick={(e) => deleteProject(proj.id, e)} className="w-10 h-10 rounded-full bg-white border border-gray-100 text-gray-400 hover:text-red-500 flex items-center justify-center shadow-sm">✕</button>
                </div>
                <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center text-4xl group-hover:bg-[#2C3E50] group-hover:text-white transition-all mb-12 shadow-sm">🏛️</div>
                <h3 className="text-4xl font-bold text-[#2C3E50] mb-4 serif leading-tight">{proj.name}</h3>
                <div className="mt-auto pt-8 border-t border-gray-50 flex items-center justify-between">
                  <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em]">{proj.steps.length} ШАГОВ</p>
                  <span className="text-orange-400 text-xs font-bold uppercase group-hover:translate-x-2 transition-transform">Старт →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col">
      <nav className="p-4 md:p-8 md:px-16 flex justify-between items-center bg-white border-b border-[#E8E2D9] sticky top-0 z-50">
        <button onClick={() => navigate('/')} className="text-[#2C3E50] hover:opacity-70 flex items-center gap-4 font-bold transition-all group">
          <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-[#2C3E50] group-hover:text-white transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
          </div>
          <span className="text-[10px] uppercase tracking-[0.3em] font-black">Главная</span>
        </button>
        <button onClick={() => setIsEditMode(!isEditMode)} className={`text-[10px] font-black uppercase tracking-[0.2em] px-10 py-4 rounded-full border transition-all ${isEditMode ? 'bg-[#2C3E50] text-white' : 'bg-white text-[#2C3E50] border-gray-200'}`}>
          {isEditMode ? 'Завершить редактирование' : 'Редактировать структуру'}
        </button>
      </nav>

      {!isEditMode && (
        <div className="w-full h-1.5 bg-gray-100 no-print">
          <div className="h-full bg-orange-400 transition-all duration-700 ease-out" style={{ width: `${progress}%` }}></div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-6 py-16 flex-1 w-full">
        {isEditMode ? (
          <QuizEditor 
            steps={activeProject?.steps || []} 
            quizName={activeProject?.name || ''}
            onRename={(name) => syncProjects(projects.map(p => p.id === currentProjectId ? { ...p, name } : p))}
            onSave={(newSteps) => syncProjects(projects.map(p => p.id === currentProjectId ? { ...p, steps: newSteps } : p))} 
            onExit={() => setIsEditMode(false)}
            onExport={async () => {
              const zip = new JSZip();
              zip.file('quiz.json', JSON.stringify(activeProject));
              // Add images if any
              activeProject?.steps.forEach(step => {
                step.options.forEach(opt => {
                  if (opt.image) {
                    const base64Data = opt.image.split(',')[1];
                    zip.file(`images/${opt.id}.jpg`, base64Data, { base64: true });
                  }
                });
              });
              const content = await zip.generateAsync({ type: 'blob' });
              const link = document.createElement('a');
              link.href = URL.createObjectURL(content);
              link.download = `${activeProject?.name}.zip`;
              link.click();
            }} 
            onImport={async (e) => {
              const file = e.target.files?.[0];
              if (file) {
                const reader = new FileReader();
                reader.onload = async (event) => {
                  try {
                    const content = JSON.parse(event.target?.result as string);
                    const newProj = { ...content, id: `import_${Date.now()}`, createdAt: Date.now() };
                    await syncProjects([newProj, ...projects]);
                    setCurrentProjectId(newProj.id);
                    setCurrentStepId(newProj.steps[0].id);
                  } catch (err) { showToast('Ошибка импорта', 'error'); }
                };
                reader.readAsText(file);
              }
            }} 
          />
        ) : (
          <div className="max-w-4xl mx-auto">
             {currentStepData && <QuizStep step={currentStepData} onSelect={handleSelect} onBack={handleBack} canGoBack={history.length > 0} currentValue={selections[currentStepId]} />}
          </div>
        )}
      </main>
    </div>
  );
};

export default QuizPage;
