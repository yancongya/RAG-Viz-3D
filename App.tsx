
import React, { useState, useEffect, useRef } from 'react';
import { Upload, Database, Box, Search, CheckCircle, FileText, Loader2, ArrowRight, Terminal, Info, ChevronRight, Activity, Cpu, Sparkles, MessageSquare, Sliders, Send, MapPin, Moon, Sun, Globe, RotateCcw, HelpCircle, BookOpen, PlayCircle } from 'lucide-react';
import { AppStep, RagState, VectorNode, ProcessingStatus, STEP_DESCRIPTIONS, Language } from './types';
import { SAMPLE_TEXT, TRANSLATIONS } from './constants';
import { vectorizeTextChunks, searchVectors, generatePosition } from './services/geminiService';
import { Visualization } from './components/Visualization';
import { Guide } from './components/Guide';
import { Documentation } from './components/Documentation';

// --- Log Stream Component ---
const LogStream: React.FC<{ logs: string[], compact?: boolean, isDarkMode: boolean }> = ({ logs, compact, isDarkMode }) => {
    const endRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    return (
        <div className={`w-full overflow-hidden relative mask-image-gradient ${compact ? 'h-16' : 'h-20'}`}>
             <div className={`absolute inset-0 bg-gradient-to-t via-transparent to-transparent z-10 ${isDarkMode ? 'from-black' : 'from-white'}`}></div>
             <div className={`flex flex-col justify-end h-full text-xs font-mono space-y-1 pb-1 ${isDarkMode ? 'text-cyan-300/80' : 'text-sky-700/80'}`}>
                {logs.slice(-4).map((log, i) => (
                    <div key={i} className="animate-in slide-in-from-bottom-2 fade-in duration-300 truncate">
                        <span className={`opacity-50 mr-2 ${isDarkMode ? 'text-cyber-accent' : 'text-sky-500'}`}>&gt;</span>
                        {log}
                    </div>
                ))}
                <div ref={endRef} />
             </div>
        </div>
    )
}

// --- Floating Tooltip Component (Updated Position: Top) ---
const StepTooltip: React.FC<{ step: AppStep, lang: Language, isDarkMode: boolean }> = ({ step, lang, isDarkMode }) => {
    const info = STEP_DESCRIPTIONS[lang][step];
    return (
        <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-64 backdrop-blur-md border p-3 rounded-xl z-50 pointer-events-none animate-in fade-in slide-in-from-bottom-2 zoom-in-95 duration-200
            ${isDarkMode ? 'bg-black/90 border-cyber-500/50 shadow-[0_0_20px_rgba(0,240,255,0.2)]' : 'bg-white/95 border-gray-200 shadow-xl text-gray-800'}
        `}>
             <h3 className={`font-bold text-xs flex items-center gap-2 mb-1 ${isDarkMode ? 'text-cyber-accent' : 'text-sky-600'}`}>
                <Activity className="w-3 h-3" />
                {info.title}
            </h3>
            <p className={`text-[10px] leading-relaxed font-light text-left ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                {info.desc}
            </p>
             {/* Triangle Arrow (Pointing Down) */}
             <div className={`absolute top-full left-1/2 -translate-x-1/2 border-x-4 border-x-transparent border-t-4 ${isDarkMode ? 'border-t-black/90' : 'border-t-white/95'}`}></div>
        </div>
    )
}

export default function App() {
  const [viewMode, setViewMode] = useState<'viz' | 'docs'>('viz'); // 'viz' | 'docs'
  const [step, setStep] = useState<AppStep>(AppStep.UPLOAD);
  const [hoveredStep, setHoveredStep] = useState<AppStep | null>(null);
  const [selectionVersion, setSelectionVersion] = useState(0);
  const [lang, setLang] = useState<Language>('zh');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [showGuide, setShowGuide] = useState(false);
  
  const [state, setState] = useState<RagState>({
    rawText: '',
    nodes: [],
    query: '',
    searchResults: [],
    scanningNodeId: null,
    selectedNodeId: null,
    similarityThreshold: 0.4 
  });
  const [status, setStatus] = useState<ProcessingStatus>({
    isProcessing: false,
    message: '',
    progress: 0,
    logs: []
  });

  const t = TRANSLATIONS[lang];

  // Apply dark mode class to html
  useEffect(() => {
      if (isDarkMode) {
          document.documentElement.classList.add('dark');
      } else {
          document.documentElement.classList.remove('dark');
      }
  }, [isDarkMode]);

  const addLog = (msg: string) => {
      setStatus(prev => ({ ...prev, logs: [...prev.logs, msg] }));
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setState(s => ({ ...s, rawText: ev.target?.result as string }));
        addLog(`${t.logs.fileLoaded}: ${file.name} (${file.size} bytes)`);
      };
      reader.readAsText(file);
    }
  };

  const useTemplate = () => {
    setState(s => ({ ...s, rawText: SAMPLE_TEXT }));
    addLog(t.logs.sampleLoaded);
  };

  const startProcessing = async () => {
    setStep(AppStep.PROCESSING);
    setStatus(prev => ({ ...prev, isProcessing: true, message: t.status.init, progress: 0, logs: [] }));
    
    addLog(t.logs.initEngine);
    
    setTimeout(async () => {
      addLog(t.logs.chunking);
      setStatus(prev => ({ ...prev, message: t.status.slicing, progress: 20 }));
      await new Promise(r => setTimeout(r, 400)); 

      addLog(t.logs.hashing);
      setStatus(prev => ({ ...prev, message: t.status.vectorizing, progress: 50 }));
      await new Promise(r => setTimeout(r, 400));

      const nodes = await vectorizeTextChunks(state.rawText);
      addLog(t.logs.generated.replace('{n}', nodes.length.toString()));

      setStatus(prev => ({ ...prev, message: t.status.indexing, progress: 80 }));
      await new Promise(r => setTimeout(r, 400));

      setState(s => ({ ...s, nodes }));
      
      // Update status to complete but keep processing true for transition animation
      setStatus(prev => ({ ...prev, message: t.status.ready, progress: 100 }));
      
      // Wait for the exit animation of the processing panel
      await new Promise(r => setTimeout(r, 800));
      
      setStatus(prev => ({ ...prev, isProcessing: false }));
      setStep(AppStep.VISUALIZATION);
    }, 200);
  };

  const performSearch = async () => {
      if (!state.query) return;
      setStep(AppStep.SEARCH);
      setState(s => ({...s, queryPosition: undefined, selectedNodeId: null})); 
      
      addLog(`${t.logs.queryReceived}: "${state.query}"`);
      setStatus(prev => ({ ...prev, isProcessing: true, message: t.status.analyzing, progress: 5 }));
      await new Promise(r => setTimeout(r, 500));
      
      setStatus(prev => ({ ...prev, message: t.status.generatingVector, progress: 15 }));
      await new Promise(r => setTimeout(r, 600));

      const queryPos = generatePosition(state.query);
      
      setState(s => ({ ...s, queryPosition: queryPos }));
      addLog(`PROJECTED VECTOR: [${queryPos[0].toFixed(2)}, ${queryPos[1].toFixed(2)}, ${queryPos[2].toFixed(2)}]`);
      setStatus(prev => ({ ...prev, message: t.status.projecting, progress: 25 }));
      
      await new Promise(r => setTimeout(r, 800));

      addLog(t.logs.knn);
      setStatus(prev => ({ ...prev, message: t.status.calculating, progress: 30 }));
      
      const rankedResults = await searchVectors(state.query, state.nodes);

      setStatus(prev => ({ ...prev, message: t.status.scanning, progress: 40 }));
      
      const topIds = new Set(rankedResults.slice(0, 3).map(n => n.id)); 
      const scanSequence = [...rankedResults.slice(3, 8), ...rankedResults.slice(0, 3)]; 

      for (let i = 0; i < scanSequence.length; i++) {
          const node = scanSequence[i];
          const isMatch = topIds.has(node.id);
          const score = rankedResults.find(r => r.id === node.id)?.score || 0;

          setState(s => ({ ...s, scanningNodeId: node.id }));
          
          addLog(`${t.logs.scanning} #${node.id.split('-')[1]}... CosSim: ${(score).toFixed(4)}`);
          setStatus(prev => ({ 
              ...prev, 
              message: `${t.status.analyzingNode} ${node.id.split('-')[1]}`,
              progress: 40 + ((i / scanSequence.length) * 50)
          }));

          const delay = isMatch ? 700 : 100; 
          await new Promise(r => setTimeout(r, delay));
      }

      setState(s => ({ ...s, scanningNodeId: null }));
      
      addLog(t.logs.reranking);
      setStatus(prev => ({ ...prev, message: t.status.generatingAnswer, progress: 100 }));
      await new Promise(r => setTimeout(r, 500));

      setState(s => ({ 
          ...s, 
          searchResults: rankedResults,
      }));
      setStatus(prev => ({ ...prev, isProcessing: false, message: t.status.complete, progress: 100 }));
      setStep(AppStep.RESULT);
  };

  const reset = () => {
      setStep(AppStep.UPLOAD);
      setState({ rawText: '', nodes: [], query: '', searchResults: [], scanningNodeId: null, selectedNodeId: null, similarityThreshold: 0.4 });
      setStatus(prev => ({ ...prev, logs: [], message: '', progress: 0 }));
  };

  const handleStepClick = (targetStep: AppStep) => {
      if (status.isProcessing) return; 

      if (targetStep === AppStep.UPLOAD) {
          if (state.nodes.length > 0) {
              if (confirm("Resetting will clear all vector index data. Continue?")) {
                  reset();
              }
          } else {
              reset();
          }
          return;
      }

      if (targetStep < step) {
           if (targetStep === AppStep.PROCESSING) {
              if (state.rawText) {
                  startProcessing();
              } else {
                  reset();
              }
          } else if (targetStep === AppStep.VISUALIZATION) {
               setStep(AppStep.VISUALIZATION);
               setState(s => ({ ...s, searchResults: [], query: '', scanningNodeId: null, selectedNodeId: null }));
               addLog(t.logs.resetView);
          }
      }
  };

  const handleResultClick = (nodeId: string) => {
      setState(s => ({ ...s, selectedNodeId: nodeId }));
      setSelectionVersion(v => v + 1);
      addLog(`${t.logs.locate}: #${nodeId.split('-')[1]}`);
  };

  const handleNodeDoubleClick = (nodeId: string) => {
      setState(s => ({ ...s, selectedNodeId: nodeId }));
      setSelectionVersion(v => v + 1);
      addLog(`${t.logs.locateDouble}: #${nodeId.split('-')[1]}`);
  }

  const getStepColor = (targetStep: AppStep) => {
    if (step === targetStep) {
        return isDarkMode 
            ? 'text-cyber-accent border-cyber-accent bg-cyber-500/30 shadow-[0_0_15px_rgba(0,240,255,0.3)]'
            : 'text-sky-600 border-sky-500 bg-sky-100 shadow-[0_0_15px_rgba(14,165,233,0.3)]';
    } 
    if (step > targetStep) {
        return isDarkMode 
            ? 'text-cyber-success border-cyber-success bg-cyber-success/10 cursor-pointer group-hover:bg-cyber-success/20'
            : 'text-emerald-600 border-emerald-500 bg-emerald-50 group-hover:bg-emerald-100';
    }
    return isDarkMode ? 'text-gray-600 border-gray-800 bg-transparent' : 'text-gray-400 border-gray-300 bg-transparent';
  };

  const steps = [
    { id: AppStep.UPLOAD, icon: Upload, label: t.steps.upload },
    { id: AppStep.PROCESSING, icon: Database, label: t.steps.processing },
    { id: AppStep.VISUALIZATION, icon: Box, label: t.steps.visualization },
    { id: AppStep.SEARCH, icon: Search, label: t.steps.search }
  ];

  const visibleResults = state.searchResults.filter(n => (n.score || 0) >= state.similarityThreshold);

  return (
    <div className={`relative w-screen h-screen flex flex-col font-sans overflow-hidden transition-colors duration-500 ${isDarkMode ? 'bg-cyber-900 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      
      {/* 3D Background - Only rendered when in 'viz' mode to save resources, or keep it mounted if you want seamless switch (hiding it is better) */}
      <div className={`absolute inset-0 z-0 transition-opacity duration-500 ${viewMode === 'viz' ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <Visualization
            nodes={state.nodes}
            step={step}
            searchResults={state.searchResults}
            scanningNodeId={state.scanningNodeId}
            selectedNodeId={state.selectedNodeId}
            isProcessing={status.isProcessing}
            queryPosition={state.queryPosition}
            similarityThreshold={state.similarityThreshold}
            onBackgroundClick={() => setState(s => ({ ...s, selectedNodeId: null }))}
            onNodeDoubleClick={handleNodeDoubleClick}
            selectionVersion={selectionVersion}
            isDarkMode={isDarkMode}
        />
      </div>

      {/* Documentation View */}
      {viewMode === 'docs' && (
          <div className="absolute inset-0 z-10 pt-20">
              <Documentation lang={lang} isDarkMode={isDarkMode} />
          </div>
      )}
      
      {/* Guide Overlay */}
      <Guide 
        isOpen={showGuide} 
        onClose={() => setShowGuide(false)} 
        lang={lang} 
        isDarkMode={isDarkMode} 
      />

      {/* Main UI Overlay - PassThrough when in Docs mode for Header */}
      <div className="absolute inset-0 pointer-events-none flex flex-col z-20">
        
        {/* --- Top Header & Navigation --- */}
        <header className="pointer-events-auto flex flex-col items-center pt-4 pb-2 z-50">
           
           <div className="w-full max-w-7xl px-6 flex justify-between items-center mb-4">
                {/* Logo / Title */}
                <div className="flex items-center gap-2">
                    <img
                        src="/logo.svg"
                        alt="RAG Viz 3D Logo"
                        className="w-8 h-8 cursor-pointer"
                        onClick={() => { setViewMode('viz'); window.location.reload(); }}
                    />
                    <h1
                        onClick={() => { setViewMode('viz'); window.location.reload(); }}
                        className={`text-2xl font-bold bg-clip-text text-transparent select-none cursor-pointer transition-transform active:scale-95 hover:brightness-125 duration-300 ${isDarkMode ? 'bg-gradient-to-r from-cyber-accent to-purple-400' : 'bg-gradient-to-r from-sky-600 to-indigo-600'}`}
                    >
                        {t.appTitle}
                    </h1>
                </div>

                {/* Controls (Theme / Lang / Reset) */}
                <div className="flex items-center gap-2">
                    {/* View Switcher: Docs vs Viz */}
                    <button 
                        onClick={() => setViewMode(viewMode === 'viz' ? 'docs' : 'viz')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all duration-300 flex items-center gap-2
                            ${isDarkMode 
                                ? (viewMode === 'docs' ? 'bg-cyber-500 text-white border-cyber-400 shadow-[0_0_15px_rgba(0,240,255,0.4)]' : 'bg-transparent text-gray-400 border-gray-700 hover:text-white hover:border-gray-500')
                                : (viewMode === 'docs' ? 'bg-sky-500 text-white border-sky-600 shadow-lg' : 'bg-transparent text-gray-500 border-gray-300 hover:text-gray-900')
                            }
                        `}
                    >
                        {viewMode === 'viz' ? <BookOpen className="w-4 h-4" /> : <PlayCircle className="w-4 h-4" />}
                        {viewMode === 'viz' ? t.docsBtn : t.vizBtn}
                    </button>

                    <div className={`w-px h-4 mx-2 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-300'}`}></div>

                    <button onClick={() => setShowGuide(true)} className={`p-2 rounded-full transition-all duration-300 hover:scale-110 active:scale-95 ${isDarkMode ? 'hover:bg-white/10 text-cyan-300 hover:shadow-[0_0_10px_rgba(0,240,255,0.3)]' : 'hover:bg-black/5 text-sky-600 hover:shadow-lg'}`}>
                        <HelpCircle className="w-4 h-4" />
                    </button>
                    <button onClick={() => setIsDarkMode(!isDarkMode)} className={`p-2 rounded-full transition-all duration-300 hover:scale-110 active:scale-95 ${isDarkMode ? 'hover:bg-white/10 text-yellow-300 hover:shadow-[0_0_10px_rgba(253,224,71,0.3)]' : 'hover:bg-black/5 text-slate-700 hover:shadow-lg'}`}>
                        {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                    </button>
                    <button onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')} className={`p-2 rounded-full transition-all duration-300 hover:scale-110 active:scale-95 font-bold text-xs ${isDarkMode ? 'hover:bg-white/10 text-cyber-accent hover:shadow-[0_0_10px_rgba(0,240,255,0.3)]' : 'hover:bg-black/5 text-sky-600 hover:shadow-lg'}`}>
                        {lang === 'zh' ? 'EN' : '中'}
                    </button>
                    {step > AppStep.UPLOAD && !status.isProcessing && viewMode === 'viz' && (
                        <button onClick={reset} className="ml-2 group bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 hover:border-red-500/60 text-red-400 px-3 py-1.5 rounded-lg text-xs transition-all duration-300 backdrop-blur-md flex items-center gap-1 hover:shadow-[0_0_15px_rgba(239,68,68,0.2)] active:scale-95">
                        <RotateCcw className="w-3 h-3 group-hover:-rotate-180 transition-transform duration-500" />
                        {t.reset}
                        </button>
                    )}
                </div>
           </div>
        </header>

        {/* --- Middle Content (Upload / Processing) - Only show in VIZ mode --- */}
        {viewMode === 'viz' && (
        <main className="flex-1 flex flex-col items-center justify-center pointer-events-none w-full px-4">
            
            {/* Upload Step */}
            {step === AppStep.UPLOAD && (
                <div className={`backdrop-blur-xl border p-8 rounded-2xl max-w-lg w-full shadow-2xl pointer-events-auto transition-all animate-in zoom-in duration-300 z-40
                    ${isDarkMode ? 'bg-cyber-800/90 border-cyber-500 text-white' : 'bg-white/90 border-gray-200 text-gray-900'}
                `}>
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <FileText className={`w-5 h-5 ${isDarkMode ? 'text-cyber-accent' : 'text-sky-600'}`} />
                        {t.uploadTitle}
                    </h2>
                    <textarea
                        className={`w-full h-40 border rounded-lg p-3 text-sm focus:outline-none mb-4 resize-none font-mono transition-colors duration-300
                            ${isDarkMode ? 'bg-cyber-900 border-cyber-700 text-gray-300 focus:border-cyber-accent' : 'bg-gray-50 border-gray-300 text-gray-700 focus:border-sky-500'}
                        `}
                        placeholder={t.pastePlaceholder}
                        value={state.rawText}
                        onChange={(e) => setState(s => ({...s, rawText: e.target.value}))}
                    />
                    <div className="flex gap-4">
                        <label className={`flex-1 cursor-pointer text-center py-2 rounded-lg border transition-all duration-300 text-sm flex items-center justify-center hover:-translate-y-0.5 hover:shadow-lg active:scale-95
                            ${isDarkMode 
                                ? 'bg-cyber-700 hover:bg-cyber-600 border-cyber-500 hover:border-cyber-accent hover:text-cyber-accent hover:shadow-[0_0_15px_rgba(0,240,255,0.2)]' 
                                : 'bg-gray-100 hover:bg-white border-gray-300 hover:border-sky-500 hover:text-sky-600'}
                        `}>
                        {t.uploadBtn}
                        <input type="file" className="hidden" onChange={handleUpload} accept=".txt,.md" />
                        </label>
                        <button onClick={useTemplate} className={`flex-1 py-2 rounded-lg border transition-all duration-300 text-sm hover:-translate-y-0.5 hover:shadow-lg active:scale-95
                            ${isDarkMode 
                                ? 'bg-cyber-700 hover:bg-cyber-600 border-cyber-500 hover:border-purple-400 hover:text-purple-300 hover:shadow-[0_0_15px_rgba(192,132,252,0.2)]' 
                                : 'bg-gray-100 hover:bg-white border-gray-300 hover:border-indigo-500 hover:text-indigo-600'}
                        `}>
                        {t.sampleBtn}
                        </button>
                    </div>
                    {state.rawText && (
                        <button onClick={startProcessing} className={`w-full mt-6 text-white font-bold py-3 rounded-lg shadow-lg flex items-center justify-center gap-2 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]
                            ${isDarkMode 
                                ? 'bg-gradient-to-r from-cyber-500 to-purple-600 hover:from-cyber-400 hover:to-purple-500 hover:shadow-[0_0_20px_rgba(0,240,255,0.4)]' 
                                : 'bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 hover:shadow-sky-500/30'}
                        `}>
                        {t.startEngine} <ArrowRight className="w-4 h-4" />
                        </button>
                    )}
                </div>
            )}

            {/* Processing Step (With Smooth Transition) */}
            {step === AppStep.PROCESSING && (
                <div className={`text-center pointer-events-auto backdrop-blur-md p-6 rounded-2xl border shadow-2xl w-[450px] z-40 transition-all duration-700 ease-in-out
                    ${isDarkMode ? 'bg-black/80 border-cyber-500/30 shadow-black/50' : 'bg-white/90 border-gray-200 shadow-xl'}
                    ${status.progress === 100 ? 'opacity-0 scale-90 blur-sm translate-y-4' : 'opacity-100 scale-100'}
                `}>
                    <div className={`flex items-center gap-4 mb-4 text-left border-b pb-4 ${isDarkMode ? 'border-gray-800' : 'border-gray-200'}`}>
                        {status.progress === 100 ? (
                            <CheckCircle className={`w-10 h-10 ${isDarkMode ? 'text-cyber-success' : 'text-emerald-500'}`} />
                        ) : (
                            <Loader2 className={`w-10 h-10 animate-spin ${isDarkMode ? 'text-cyber-accent' : 'text-sky-600'}`} />
                        )}
                        <div>
                             <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{STEP_DESCRIPTIONS[lang][step].title}</h2>
                             <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{STEP_DESCRIPTIONS[lang][step].desc}</p>
                        </div>
                    </div>
                    <div className={`flex justify-between text-xs font-mono mb-1 ${isDarkMode ? 'text-cyan-400' : 'text-sky-600'}`}>
                        <span>{status.message}</span>
                        <span>{status.progress}%</span>
                    </div>
                    <div className={`w-full h-1 rounded-full mb-4 overflow-hidden ${isDarkMode ? 'bg-cyber-900' : 'bg-gray-200'}`}>
                        <div className={`h-full transition-all duration-300 ease-out ${isDarkMode ? 'bg-cyber-accent' : 'bg-sky-500'}`} style={{ width: `${status.progress}%` }} />
                    </div>
                    <div className={`rounded-lg border p-2 ${isDarkMode ? 'bg-black/50 border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
                        <LogStream logs={status.logs} isDarkMode={isDarkMode} />
                    </div>
                </div>
            )}
        </main>
        )}

        {/* --- Right Sidebar (Context Only) - Only in VIZ mode --- */}
        {(step >= AppStep.VISUALIZATION && viewMode === 'viz') && (
            <div className="absolute right-0 top-24 bottom-24 w-72 pointer-events-auto flex flex-col gap-4 animate-in slide-in-from-right-10 fade-in duration-700 p-4 z-20">
               {step === AppStep.RESULT && (
                   <div className={`backdrop-blur-md border p-4 rounded-xl shadow-lg flex-1 overflow-hidden flex flex-col min-h-0 animate-in zoom-in-95 duration-500
                       ${isDarkMode ? 'bg-cyber-800/90 border-cyber-500' : 'bg-white/90 border-gray-200'}
                   `}>
                      <h3 className="text-xs font-bold text-gray-400 uppercase mb-2 flex items-center justify-between flex-shrink-0">
                        {t.contextContext}
                        <span className={`text-xs px-2 py-0.5 rounded-full ${isDarkMode ? 'text-cyber-success bg-cyber-success/10' : 'text-emerald-700 bg-emerald-100'}`}>{visibleResults.length}</span>
                      </h3>
                      
                      <div className={`flex flex-col gap-1 border-b pb-2 mb-2 ${isDarkMode ? 'border-cyber-700' : 'border-gray-200'}`}>
                          <div className="flex justify-between text-[10px] text-gray-400">
                              <span className="flex items-center gap-1"><Sliders className="w-3 h-3"/> {t.threshold}</span>
                              <span className={`font-mono ${isDarkMode ? 'text-cyber-accent' : 'text-sky-600'}`}>{(state.similarityThreshold * 100).toFixed(0)}%</span>
                          </div>
                          <input 
                            type="range" min="0" max="1" step="0.05"
                            value={state.similarityThreshold}
                            onChange={(e) => setState(s => ({...s, similarityThreshold: parseFloat(e.target.value)}))}
                            className={`w-full h-1 rounded-lg appearance-none cursor-pointer ${isDarkMode ? 'bg-cyber-700 accent-cyber-accent' : 'bg-gray-200 accent-sky-500'}`}
                          />
                      </div>

                      {visibleResults.length === 0 ? (
                          <div className="flex flex-col items-center justify-center flex-1 text-gray-500 text-xs italic">
                              <p>{t.noResults}</p>
                          </div>
                      ) : (
                        <div className="space-y-3 overflow-y-auto custom-scrollbar flex-1 pr-1">
                            {visibleResults.slice(0, 8).map((node, i) => (
                            <button 
                                key={node.id} 
                                onClick={() => handleResultClick(node.id)}
                                className={`w-full text-left p-2 rounded border transition-all duration-200 group relative
                                    ${state.selectedNodeId === node.id 
                                        ? (isDarkMode ? 'border-cyber-accent bg-cyber-700/80 shadow-[0_0_10px_rgba(0,240,255,0.2)]' : 'border-sky-500 bg-sky-50 ring-1 ring-sky-500') 
                                        : (isDarkMode ? 'bg-cyber-900/50 border-cyber-700 hover:border-cyber-success hover:bg-cyber-700/50 hover:translate-x-1' : 'bg-gray-50 border-gray-200 hover:border-emerald-400 hover:bg-white hover:translate-x-1')}
                                `}
                            >
                                <div className="flex justify-between items-center mb-1">
                                    <span className={`text-[10px] font-mono ${state.selectedNodeId === node.id ? (isDarkMode ? 'text-cyber-accent' : 'text-sky-700') : 'text-gray-500'}`}>
                                        #{node.id.split('-')[1]}
                                    </span>
                                    <span className={`text-[10px] font-bold ${isDarkMode ? 'text-cyber-success' : 'text-emerald-600'}`}>{((node.score || 0) * 100).toFixed(0)}%</span>
                                </div>
                                <p className={`text-[10px] line-clamp-2 transition-colors border-l-2 pl-2 ${state.selectedNodeId === node.id 
                                    ? (isDarkMode ? 'text-white border-cyber-accent' : 'text-gray-900 border-sky-500') 
                                    : (isDarkMode ? 'text-gray-300 group-hover:text-white border-cyber-500' : 'text-gray-600 group-hover:text-gray-900 border-gray-300')}`}>
                                    {node.text}
                                </p>
                                {state.selectedNodeId === node.id && (
                                    <div className="absolute right-2 top-2">
                                        <MapPin className={`w-3 h-3 animate-bounce ${isDarkMode ? 'text-cyber-accent' : 'text-sky-500'}`} />
                                    </div>
                                )}
                            </button>
                            ))}
                        </div>
                      )}
                   </div>
               )}
            </div>
        )}

        {/* --- Bottom Container (Steps & Chat) - Only in VIZ mode --- */}
        {viewMode === 'viz' && (
        <div className="absolute bottom-0 left-0 right-0 pointer-events-none flex flex-col items-center pb-6 px-4 z-50">
            <div className="w-full max-w-3xl flex flex-col items-center gap-4 pointer-events-auto">
                
                {/* Steps Navigation (Now at Bottom) */}
                <div className={`flex backdrop-blur-xl border rounded-full px-6 py-2 shadow-2xl items-center gap-6 transition-all duration-700 ease-out animate-in slide-in-from-bottom-24
                    ${isDarkMode ? 'bg-cyber-900/90 border-cyber-700' : 'bg-white/80 border-gray-200'}
                    ${step < AppStep.VISUALIZATION ? 'opacity-0 translate-y-10' : 'opacity-100 translate-y-0'}
                `}>
                    {steps.map((s, idx) => (
                        <div key={s.id} className="flex items-center relative">
                            <button 
                                onMouseEnter={() => setHoveredStep(s.id)}
                                onMouseLeave={() => setHoveredStep(null)}
                                onClick={() => handleStepClick(s.id)}
                                disabled={status.isProcessing}
                                className={`flex flex-col items-center gap-1 group outline-none transition-all duration-300
                                    ${step === s.id ? 'scale-110' : 'opacity-70 hover:opacity-100 hover:scale-105'}
                                `}
                            >
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 shadow-lg
                                    ${getStepColor(s.id)}
                                    ${step !== s.id && !status.isProcessing ? (isDarkMode ? 'group-hover:border-cyber-accent group-hover:shadow-[0_0_10px_rgba(0,240,255,0.4)]' : 'group-hover:border-sky-400 group-hover:shadow-md') : ''}
                                `}>
                                    {s.id < step ? <CheckCircle className="w-4 h-4"/> : <s.icon className="w-4 h-4" />}
                                </div>
                                <span className={`text-[10px] uppercase tracking-wider font-bold whitespace-nowrap hidden sm:block ${isDarkMode ? 'text-gray-400 group-hover:text-white' : 'text-gray-500 group-hover:text-gray-900'}`}>{s.label}</span>
                            </button>
                            {hoveredStep === s.id && <StepTooltip step={s.id} lang={lang} isDarkMode={isDarkMode} />}
                            {idx < steps.length - 1 && (
                                <div className={`w-8 h-0.5 mx-2 transition-all duration-500 ${
                                    step > s.id 
                                        ? (isDarkMode ? 'bg-cyber-success' : 'bg-emerald-500') 
                                        : (isDarkMode ? 'bg-cyber-700' : 'bg-gray-200')
                                }`}></div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Chat Interface (Conditional) */}
                {(step >= AppStep.VISUALIZATION) && (
                    <div className="w-full flex flex-col gap-2 animate-in slide-in-from-bottom-10 fade-in duration-700 delay-100">
                         {/* 1. Processing/Thinking Indicator */}
                        {status.isProcessing && (
                            <div className="mb-2 animate-in slide-in-from-bottom-2 duration-300">
                                <div className={`backdrop-blur-md border rounded-2xl p-4 shadow-xl
                                    ${isDarkMode ? 'bg-black/60 border-cyber-500/30' : 'bg-white/90 border-gray-200'}
                                `}>
                                    <div className="flex items-center gap-2 mb-2">
                                        <Sparkles className={`w-4 h-4 animate-pulse ${isDarkMode ? 'text-cyber-accent' : 'text-sky-500'}`}/>
                                        <span className={`text-xs font-bold uppercase ${isDarkMode ? 'text-cyber-accent' : 'text-sky-600'}`}>{t.aiThinking}</span>
                                    </div>
                                    <LogStream logs={status.logs} compact isDarkMode={isDarkMode} />
                                </div>
                            </div>
                        )}

                        {/* 2. Input Bar */}
                        <div className={`backdrop-blur-xl border rounded-full px-2 py-2 shadow-2xl flex items-center gap-2 ring-1 transition-all duration-300
                            ${isDarkMode 
                                ? 'bg-cyber-900/90 border-cyber-500 ring-white/10 focus-within:ring-cyber-accent focus-within:shadow-[0_0_20px_rgba(0,240,255,0.3)] hover:border-cyber-400' 
                                : 'bg-white/90 border-gray-200 ring-black/5 focus-within:ring-sky-500 focus-within:shadow-xl hover:border-sky-300'}
                        `}>
                            <div className="pl-4 pr-2">
                                <MessageSquare className="w-5 h-5 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                value={state.query}
                                onChange={(e) => setState(s => ({...s, query: e.target.value}))}
                                onKeyDown={(e) => e.key === 'Enter' && performSearch()}
                                className={`flex-1 bg-transparent text-sm placeholder-gray-500 outline-none h-10 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}
                                placeholder={status.isProcessing ? t.status.init : t.inputPlaceholder}
                                disabled={status.isProcessing}
                            />
                            <button
                                onClick={performSearch}
                                disabled={status.isProcessing || !state.query}
                                className={`p-2 rounded-full transition-all duration-300 ${
                                    state.query && !status.isProcessing 
                                        ? (isDarkMode ? 'bg-cyber-accent text-black hover:scale-110 hover:shadow-[0_0_15px_rgba(0,240,255,0.5)] active:scale-95' : 'bg-sky-500 text-white hover:bg-sky-600 hover:scale-110 hover:shadow-lg active:scale-95') 
                                        : (isDarkMode ? 'bg-cyber-800 text-gray-500' : 'bg-gray-200 text-gray-400')
                                }`}
                            >
                                {status.isProcessing ? <Loader2 className="w-5 h-5 animate-spin"/> : <Send className="w-5 h-5 ml-0.5" />}
                            </button>
                        </div>
                    </div>
                )}
                
                <div className="text-center animate-in fade-in duration-1000 delay-500">
                    <p className="text-[10px] text-gray-500 font-mono">
                        {t.footer}
                    </p>
                </div>
            </div>
        </div>
        )}

      </div>
    </div>
  );
}