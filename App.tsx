import React, { useState, useEffect, useRef } from 'react';
import { generateImage } from './services/api';
import { generateChat, generateChatStream } from './services/chat';
import { CHAT_MODELS, DEEPSEEK_MODEL_ID, DEFAULT_CHAT_MODEL_ID } from './constants';
import { ApiKeyInput } from './components/ApiKeyInput';
import { CustomSelect } from './components/CustomSelect';
import { SparklesIcon, ImageIcon, DownloadIcon, LoaderIcon, AlertCircleIcon, TrashIcon } from './components/Icons';
import logo from './logo.png';
import { LOCAL_STORAGE_KEY_API_KEY, DEFAULT_MODEL_ID, RESOLUTION_GROUPS, DEFAULT_RESOLUTION, AVAILABLE_MODELS, PROMPT_SUGGESTIONS, SYSTEM_PROMPT_PRESETS, DEFAULT_SYSTEM_PROMPT, DEFAULT_TEMPERATURE, DEFAULT_TOP_P, LOCAL_STORAGE_KEY_HISTORY } from './constants';
import { GeneratedImage } from './types';
import { translations, getSystemLanguage, Language } from './i18n';
import { ImagePreviewModal } from './components/ImagePreviewModal';

// --- Solarpunk UI Components ---

const OrganicButton = ({ onClick, active, icon: Icon, label, className = '' }: any) => (
  <button
    onClick={onClick}
    className={`
      flex items-center justify-center gap-2 px-6 py-3 rounded-2xl transition-all duration-500 font-medium text-sm
      ${active 
        ? 'bg-gradient-to-br from-emerald-100 to-white text-emerald-900 shadow-inner ring-1 ring-emerald-200' 
        : 'text-emerald-800/60 hover:text-emerald-900 hover:bg-white/40'
      }
      ${className}
    `}
  >
    <Icon className={`w-4 h-4 ${active ? 'text-emerald-600' : 'opacity-70'}`} />
    <span className="tracking-wide">{label}</span>
  </button>
);

const SectionTitle = ({ title }: { title: string }) => (
    <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-[1px] bg-emerald-300/50"></div>
        <h2 className="text-lg font-serif italic text-emerald-900/80">{title}</h2>
        <div className="flex-1 h-[1px] bg-emerald-300/50"></div>
    </div>
);

// Copy Icon Component
const CopyIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
);

const CheckIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const SettingsIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.74v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export default function App() {
  const [language, setLanguage] = useState<Language>(getSystemLanguage());
  const t = translations[language];

  const [apiKey, setApiKey] = useState('');
  const [prompt, setPrompt] = useState('');
  const [selectedResolution, setSelectedResolution] = useState(DEFAULT_RESOLUTION);
  const [showPromptSuggestions, setShowPromptSuggestions] = useState(false);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const [batchSize, setBatchSize] = useState(1);
  
  const getCurrentIndices = () => {
    let groupIndex = 0;
    let ratioIndex = 0;
    RESOLUTION_GROUPS.forEach((group, gIdx) => {
        group.options.forEach((opt, rIdx) => {
            if (opt.value === selectedResolution.value) {
                groupIndex = gIdx;
                ratioIndex = rIdx;
            }
        });
    });
    return { groupIndex, ratioIndex };
  };

  const { groupIndex, ratioIndex } = getCurrentIndices();

  const handleGroupChange = (newGroupIndex: number) => {
      const newResolution = RESOLUTION_GROUPS[newGroupIndex].options[ratioIndex];
      setSelectedResolution(newResolution);
  };

  const handleRatioChange = (newRatioIndex: number) => {
      const newResolution = RESOLUTION_GROUPS[groupIndex].options[newRatioIndex];
      setSelectedResolution(newResolution);
  };

  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL_ID);
  const [currentImage, setCurrentImage] = useState<GeneratedImage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  const [viewingImage, setViewingImage] = useState<GeneratedImage | null>(null);

  const handleGenerateAgain = (promptText: string) => {
    setPrompt(promptText);
    setViewingImage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const [chatPrompt, setChatPrompt] = useState('');
  const [chatAnswer, setChatAnswer] = useState<string>('');
  const [chatLoading, setChatLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'image' | 'chat'>('image');
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [selectedChatModel, setSelectedChatModel] = useState<string>(DEFAULT_CHAT_MODEL_ID);
  const chatListRef = useRef<HTMLDivElement>(null);
  const [showRateLimitNotice, setShowRateLimitNotice] = useState(false);
  const [chatAbortController, setChatAbortController] = useState<AbortController | null>(null);
  
  // System Prompt State
  const [systemPrompt, setSystemPrompt] = useState(DEFAULT_SYSTEM_PROMPT);
  const [selectedSystemPreset, setSelectedSystemPreset] = useState(0); // Index 0 is default
  const [showSystemPromptSettings, setShowSystemPromptSettings] = useState(false);
  const [temperature, setTemperature] = useState(DEFAULT_TEMPERATURE);
  const [topP, setTopP] = useState(DEFAULT_TOP_P);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);

  const [copyStatus, setCopyStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const storedKey = localStorage.getItem(LOCAL_STORAGE_KEY_API_KEY);
    if (storedKey) {
      setApiKey(storedKey);
    } else {
      const envKey = import.meta.env.VITE_MODELSCOPE_API_KEY;
      if (envKey) setApiKey(envKey);
    }

    const storedHistory = localStorage.getItem(LOCAL_STORAGE_KEY_HISTORY);
    if (storedHistory) {
        try {
            setHistory(JSON.parse(storedHistory));
        } catch (e) {
            console.error("Failed to parse history", e);
        }
    }

    if (textareaRef.current) {
        textareaRef.current.focus();
    }
    
    // Close suggestions on click outside
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowPromptSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const el = chatListRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [chatMessages]);

  useEffect(() => {
      if (history.length > 0) {
          // Filter out pending items from local storage to avoid stuck loading states on reload
          const safeHistory = history.filter(h => h.status !== 'pending');
          localStorage.setItem(LOCAL_STORAGE_KEY_HISTORY, JSON.stringify(safeHistory));
      }
  }, [history]);
  
  // Reset copy status after 2 seconds
  useEffect(() => {
    if (copyStatus !== 'idle') {
        const timer = setTimeout(() => setCopyStatus('idle'), 2000);
        return () => clearTimeout(timer);
    }
  }, [copyStatus]);

  const handleApiKeyChange = (key: string) => {
    setApiKey(key);
    localStorage.setItem(LOCAL_STORAGE_KEY_API_KEY, key);
    setError(null);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    if (!apiKey) {
      setError(t.apiKeyError);
      return;
    }

    setError(null);
    setShowRateLimitNotice(false);

    // Create placeholders
    const newPlaceholders: GeneratedImage[] = Array.from({ length: batchSize }).map(() => ({
        id: crypto.randomUUID(),
        url: '',
        prompt: prompt.trim(),
        createdAt: Date.now(),
        status: 'pending'
    }));

    // Add to history immediately
    setHistory(prev => [...newPlaceholders, ...prev]);
    // Set first placeholder as current image to show loading state in main view
    setCurrentImage(newPlaceholders[0]);

    // Launch requests concurrently
    newPlaceholders.forEach(item => {
        generateImage({
            prompt: item.prompt,
            apiKey,
            model: selectedModel,
            size: selectedResolution.value
        })
        .then(url => {
            setHistory(prev => prev.map(h => 
                h.id === item.id ? { ...h, status: 'success', url } : h
            ));
            // Update current image if it's the one we just finished and it's currently selected
            setCurrentImage(prev => (prev && prev.id === item.id) ? { ...prev, status: 'success', url } : prev);
        })
        .catch(err => {
            const msg = err instanceof Error ? err.message : 'Unknown error';
            setHistory(prev => prev.map(h => 
                h.id === item.id ? { ...h, status: 'error', error: msg } : h
            ));
             setCurrentImage(prev => (prev && prev.id === item.id) ? { ...prev, status: 'error', error: msg } : prev);
            
            if (msg.toLowerCase().includes('429') || msg.toLowerCase().includes('rate limit')) {
                setShowRateLimitNotice(true);
            }
        });
    });
  };

  const handleDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (e) {
      console.error("Download failed, trying direct link", e);
      window.open(url, '_blank');
    }
  };

  const handleCopyImage = async (url: string) => {
      try {
          const response = await fetch(url);
          const blob = await response.blob();
          
          if (navigator.clipboard && navigator.clipboard.write) {
             try {
                await navigator.clipboard.write([
                    new ClipboardItem({
                        [blob.type]: blob
                    })
                ]);
                setCopyStatus('success');
                return;
             } catch (err) {
                console.warn('ClipboardItem write failed, likely due to format or permission', err);
             }
          }
          throw new Error('Clipboard write failed');
      } catch (err) {
          console.error("Copy failed", err);
          setCopyStatus('error');
      }
  };

  const clearHistory = () => {
      setHistory([]);
      setCurrentImage(null);
      localStorage.removeItem(LOCAL_STORAGE_KEY_HISTORY);
  }

  const deleteHistoryItem = (e: React.MouseEvent, index: number) => {
      e.stopPropagation();
      const newHistory = [...history];
      newHistory.splice(index, 1);
      setHistory(newHistory);
      if (history[index] === currentImage) {
          setCurrentImage(null);
      }
      if (newHistory.length === 0) {
          localStorage.removeItem(LOCAL_STORAGE_KEY_HISTORY);
      }
  };

  const toggleLanguage = () => {
      setLanguage(prev => prev === 'en' ? 'zh' : 'en');
  }

  const handleAsk = async () => {
    if (!chatPrompt.trim()) return;
    if (!apiKey) { setError(t.apiKeyError); return; }
    setChatLoading(true);
    setError(null);
    setShowRateLimitNotice(false);
    const nextMessages = [...chatMessages, { role: 'user', content: chatPrompt.trim() }];
    const withAssistantSeed = [...nextMessages, { role: 'assistant', content: '' }];
    setChatMessages(withAssistantSeed);
    setChatPrompt('');
    try {
      const controller = new AbortController();
      setChatAbortController(controller);
      const answer = await generateChatStream({
        messages: nextMessages,
        apiKey,
        model: selectedChatModel,
        signal: controller.signal,
        systemPrompt: systemPrompt,
        temperature: temperature,
        top_p: topP,
        onChunk: (text) => {
          setChatMessages(prev => {
            const arr = [...prev];
            const idx = arr.length - 1;
            if (idx >= 0 && arr[idx].role === 'assistant') {
              arr[idx] = { role: 'assistant', content: arr[idx].content + text };
            }
            return arr;
          });
        }
      });
      setChatAnswer(answer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (err instanceof Error) setError(err.message); else setError(t.unknownError);
      const lower = (msg || '').toLowerCase();
      if (lower.includes('429') || lower.includes('rate limit') || lower.includes('限流')) {
        setShowRateLimitNotice(true);
      }
    } finally {
      setChatLoading(false);
      setChatAbortController(null);
    }
  }

  const handleCancelChat = () => {
    if (chatAbortController) {
      chatAbortController.abort();
    }
  }

  const clearChat = () => {
    setChatMessages([]);
    setChatAnswer('');
  }

  const [previewPrompt, setPreviewPrompt] = useState('');

  return (
    <div className="min-h-screen w-full flex flex-col items-center py-6 md:py-12 px-4 sm:px-6 relative overflow-x-hidden">
      
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none -z-10">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-emerald-100/40 rounded-full blur-[100px] mix-blend-multiply opacity-70 animate-[pulse_8s_ease-in-out_infinite]"></div>
          <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-amber-100/40 rounded-full blur-[100px] mix-blend-multiply opacity-70 animate-[pulse_10s_ease-in-out_infinite_reverse]"></div>
      </div>

      {/* Header */}
      <header className="w-full max-w-6xl flex flex-col md:flex-row items-center justify-between gap-6 mb-12 relative z-10">
        <div className="flex items-center gap-4 group">
            <div className="w-12 h-12 rounded-[1rem] rounded-tr-[2rem] bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-500">
               <span className="font-serif italic text-white text-2xl font-bold">Z</span>
            </div>
            <div>
                <h1 className="text-3xl text-emerald-950 font-serif tracking-tight">Z-Image</h1>
                <p className="text-xs text-emerald-600/70 font-medium tracking-widest uppercase">Solarpunk Edition</p>
            </div>
        </div>
        
        <div className="flex items-center gap-3 bg-white/40 p-2 rounded-full backdrop-blur-sm border border-white/50 shadow-sm">
            <ApiKeyInput 
                apiKey={apiKey} 
                onApiKeyChange={handleApiKeyChange} 
                labels={{
                    placeholder: t.apiKeyPlaceholder,
                    update: t.updateApiKey,
                    get: t.getApiKey,
                    save: t.saveKey,
                    cancel: t.cancel
                }}
            />
             <div className="w-[1px] h-6 bg-emerald-200/50 mx-1"></div>
             <button 
                onClick={toggleLanguage}
                className="w-10 h-10 rounded-full bg-white/50 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900 flex items-center justify-center text-xs font-serif transition-colors"
            >
                {language === 'en' ? '中' : 'En'}
            </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-4 mb-8 bg-white/30 p-1.5 rounded-3xl backdrop-blur-sm border border-white/40 shadow-sm">
          <OrganicButton 
            active={activeTab === 'image'} 
            onClick={() => setActiveTab('image')} 
            icon={SparklesIcon} 
            label={t.imageTab} 
          />
          <OrganicButton 
            active={activeTab === 'chat'} 
            onClick={() => setActiveTab('chat')} 
            icon={LoaderIcon} 
            label={t.chatTab} 
          />
      </div>

      {showRateLimitNotice && (
        <div className="w-full max-w-2xl mb-8 animate-in fade-in slide-in-from-top-4">
          <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 backdrop-blur px-4 py-3 text-amber-900 shadow-sm">
            <AlertCircleIcon className="w-5 h-5 text-amber-600" />
            <p className="text-sm font-medium">
              {t.rateLimitNotice}
            </p>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="w-full max-w-6xl min-h-[600px] flex flex-col md:flex-row gap-8 items-start relative z-10">
        
        {activeTab === 'image' && (
        <>
            {/* Input Panel (Left) */}
            <section className="w-full md:w-[400px] shrink-0 solar-card rounded-[2.5rem] p-6 md:p-8 flex flex-col gap-6 relative group z-20">
                 {/* Decorative background shape */}
                 <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-100/30 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>

                <div className="relative">
                    <div className="flex items-center justify-between mb-4">
                        <SectionTitle title={t.promptLabel} />
                        <div className="relative" ref={suggestionsRef}>
                          <button
                            onClick={() => setShowPromptSuggestions(!showPromptSuggestions)}
                            className="text-xs text-emerald-600 hover:text-emerald-800 bg-white/50 px-3 py-1 rounded-full border border-emerald-100 hover:bg-emerald-50 transition-colors flex items-center gap-1"
                          >
                            <SparklesIcon className="w-3 h-3" />
                            <span>{t.inspiration}</span>
                          </button>
                          
                          {/* Suggestions Popover */}
                          {showPromptSuggestions && (
                            <div className="absolute right-0 top-full mt-2 w-80 max-h-[400px] overflow-y-auto bg-white/95 backdrop-blur-xl border border-emerald-100 rounded-2xl shadow-xl z-50 p-2 animate-in fade-in zoom-in-95 duration-200">
                                {Array.from(new Set(PROMPT_SUGGESTIONS.map(p => p.category))).map(category => (
                                    <div key={category} className="mb-2">
                                        <h4 className="px-3 py-1 text-[10px] font-bold text-emerald-400 uppercase tracking-widest border-b border-emerald-50 mb-1">{category}</h4>
                                        {PROMPT_SUGGESTIONS.filter(p => p.category === category).map((item, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => {
                                                    setPrompt(item.prompt);
                                                    setShowPromptSuggestions(false);
                                                    setPreviewPrompt('');
                                                }}
                                                onMouseEnter={() => setPreviewPrompt(item.prompt)}
                                                onMouseLeave={() => setPreviewPrompt('')}
                                                className="w-full text-left px-3 py-2 text-xs text-emerald-800 hover:bg-emerald-50 rounded-lg transition-colors truncate block"
                                            >
                                                {item.label}
                                            </button>
                                        ))}
                                    </div>
                                ))}
                            </div>
                          )}
                        </div>
                    </div>
                    
                    <textarea
                        ref={textareaRef}
                        value={previewPrompt || prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleGenerate();
                            }
                        }}
                        placeholder={t.promptPlaceholder}
                        className={`w-full min-h-[160px] p-5 rounded-2xl solar-input resize-none text-base leading-relaxed transition-opacity duration-200 ${previewPrompt ? 'opacity-60 italic text-emerald-700' : ''}`}
                        readOnly={!!previewPrompt}
                    />
                     {previewPrompt && (
                        <div className="absolute bottom-4 right-4 text-[10px] bg-emerald-100 text-emerald-700 px-2 py-1 rounded-md pointer-events-none">
                            Previewing...
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                     <CustomSelect
                        value={selectedModel}
                        onChange={(val) => setSelectedModel(val)}
                        options={AVAILABLE_MODELS.map(model => ({ value: model.id, label: model.label }))}
                        label={t.modelLabel}
                    />

                    {/* Batch Size Selector */}
                    <div>
                        <div className="text-xs font-serif italic text-emerald-700/70 mb-1.5 ml-1">{t.batchSize}</div>
                        <div className="flex bg-white/60 rounded-2xl border border-emerald-100/80 p-1">
                            {[1, 2, 3, 4].map((num) => (
                                <button
                                    key={num}
                                    onClick={() => setBatchSize(num)}
                                    className={`
                                        flex-1 py-2 text-sm font-medium rounded-xl transition-all
                                        ${batchSize === num 
                                            ? 'bg-emerald-100/50 text-emerald-800 shadow-sm ring-1 ring-emerald-200/50' 
                                            : 'text-emerald-700/60 hover:bg-white/50 hover:text-emerald-900'
                                        }
                                    `}
                                >
                                    {num}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                         <CustomSelect
                            value={groupIndex}
                            onChange={(val) => handleGroupChange(Number(val))}
                            options={RESOLUTION_GROUPS.map((group, idx) => ({
                                value: idx,
                                // @ts-ignore
                                label: t.qualities[group.name] || group.name
                            }))}
                            label={t.qualityLabel}
                        />
                         <CustomSelect
                            value={ratioIndex}
                            onChange={(val) => handleRatioChange(Number(val))}
                            options={RESOLUTION_GROUPS[groupIndex].options.map((option, idx) => {
                                const simpleLabel = option.label.split(' ')[0];
                                const translatedLabel = (t as any).ratios?.[simpleLabel] || simpleLabel;
                                return { value: idx, label: translatedLabel };
                            })}
                            label={t.ratioLabel}
                        />
                    </div>
                </div>

                <div className="pt-4 mt-auto">
                    <button
                        onClick={handleGenerate}
                        disabled={!prompt.trim()}
                        className="w-full py-4 rounded-2xl btn-primary font-serif font-bold tracking-wide text-lg flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
                    >
                         <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out rounded-2xl pointer-events-none"></div>
                        <SparklesIcon className="w-5 h-5" />
                        <span>{t.generateButton}</span>
                    </button>
                    {selectedResolution && (
                         <div className="text-center mt-3 text-[10px] text-emerald-800/40 font-mono">
                            Target: {selectedResolution.width} x {selectedResolution.height} | Batch: {batchSize}
                         </div>
                    )}
                </div>
            </section>

            {/* Output Panel (Right) */}
            <section className="flex-1 w-full min-h-[600px] solar-card rounded-[2.5rem] p-4 md:p-6 flex flex-col relative overflow-hidden bg-white/60">
                {currentImage ? (
                    <div className="w-full h-full flex flex-col">
                         {/* Make wrapper full size and use pointer-events trick for right click */}
                        <div className="flex-1 flex items-center justify-center relative group rounded-2xl overflow-hidden bg-emerald-50/30 border border-emerald-100/50">
                             {currentImage.status === 'success' ? (
                                <>
                                    <img 
                                        src={currentImage.url} 
                                        alt={currentImage.prompt}
                                        className="max-w-full max-h-[70vh] object-contain shadow-lg rounded-lg transition-transform duration-700 group-hover:scale-[1.02] relative z-10"
                                    />
                                    {/* Overlay only for buttons, letting clicks pass through to image elsewhere */}
                                    <div className="absolute inset-0 z-20 pointer-events-none flex items-end justify-center pb-8 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <div className="flex gap-3 pointer-events-auto bg-black/10 backdrop-blur-md p-2 rounded-full border border-white/20">
                                            <button 
                                                onClick={() => handleDownload(currentImage.url, `z-solar-${Date.now()}.png`)}
                                                className="bg-white text-emerald-900 px-6 py-2.5 rounded-full font-medium shadow-xl hover:bg-emerald-50 hover:scale-105 transition-all flex items-center gap-2"
                                            >
                                                <DownloadIcon className="w-4 h-4" />
                                                {t.download}
                                            </button>
                                            <button 
                                                onClick={() => handleCopyImage(currentImage.url)}
                                                className={`
                                                    px-4 py-2.5 rounded-full font-medium shadow-xl hover:scale-105 transition-all flex items-center gap-2
                                                    ${copyStatus === 'success' ? 'bg-green-100 text-green-700' : copyStatus === 'error' ? 'bg-red-100 text-red-700' : 'bg-white text-emerald-900 hover:bg-emerald-50'}
                                                `}
                                            >
                                                {copyStatus === 'success' ? <CheckIcon className="w-4 h-4" /> : <CopyIcon className="w-4 h-4" />}
                                                {copyStatus === 'success' ? t.copySuccess : copyStatus === 'error' ? t.copyFailed : t.copy}
                                            </button>
                                        </div>
                                    </div>
                                </>
                             ) : currentImage.status === 'error' ? (
                                <div className="text-center p-8">
                                    <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                                        <AlertCircleIcon className="w-8 h-8 text-red-500" />
                                    </div>
                                    <p className="text-red-600 font-medium">Generation Failed</p>
                                    <p className="text-xs text-red-400 mt-2 max-w-xs mx-auto">{currentImage.error}</p>
                                </div>
                             ) : (
                                <div className="text-center p-8 flex flex-col items-center">
                                    <div className="w-20 h-20 relative mb-6">
                                        <div className="absolute inset-0 rounded-full border-4 border-emerald-100"></div>
                                        <div className="absolute inset-0 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin"></div>
                                        <div className="absolute inset-4 rounded-full bg-emerald-50 flex items-center justify-center animate-pulse">
                                            <SparklesIcon className="w-6 h-6 text-emerald-400" />
                                        </div>
                                    </div>
                                    <p className="text-emerald-800 font-medium animate-pulse">Creating your masterpiece...</p>
                                    <p className="text-xs text-emerald-600/60 mt-2">This may take a few moments</p>
                                </div>
                             )}
                        </div>
                        <div className="mt-6 px-4">
                            <p className="text-sm font-serif italic text-emerald-800/60 border-l-2 border-emerald-300 pl-4 py-1">
                                "{currentImage.prompt}"
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-emerald-800/50 p-8">
                        <div className="w-32 h-32 rounded-full border-2 border-dashed border-emerald-200/50 flex items-center justify-center mb-8 animate-[spin_20s_linear_infinite]">
                             <div className="w-24 h-24 rounded-full bg-emerald-100/20 blur-xl"></div>
                        </div>
                        
                        <div className="max-w-md text-center">
                            <h3 className="font-serif text-2xl text-emerald-900 mb-6">{t.stepsTitle}</h3>
                            <div className="space-y-4 text-left">
                                {(t as any).steps.map((step: string, i: number) => (
                                    <div key={i} className="flex items-center gap-4 group">
                                        <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-sm font-bold shadow-sm group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                                            {i + 1}
                                        </span>
                                        <p className="text-sm text-emerald-700 group-hover:text-emerald-900 transition-colors">{step}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </section>
        </>
        )}

        {activeTab === 'chat' && (
             <section className="w-full h-[700px] solar-card rounded-[2.5rem] overflow-hidden flex flex-col shadow-2xl shadow-emerald-900/10">
                 <div className="p-4 md:p-6 border-b border-emerald-100/50 bg-white/40 flex justify-between items-start relative z-20">
                    <div className="flex items-start gap-4">
                         {/* Avatar */}
                         <div className="w-12 h-12 rounded-full bg-emerald-100 overflow-hidden shadow-inner border-2 border-white shrink-0">
                            <img 
                                src="/assets/avatar.jpg" 
                                alt="AI Avatar" 
                                className="w-full h-full object-cover" 
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src = logo;
                                }}
                            />
                         </div>
                         
                         <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                                <CustomSelect
                                    value={selectedChatModel}
                                    onChange={(val) => setSelectedChatModel(val)}
                                    options={CHAT_MODELS.map(m => ({ value: m.id, label: m.label }))}
                                    className="min-w-[160px] md:min-w-[200px]"
                                />
                                <button
                                    onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
                                    className={`p-2 rounded-lg transition-colors ${showAdvancedSettings ? 'bg-emerald-100 text-emerald-700' : 'text-emerald-500 hover:bg-emerald-50'}`}
                                    title={t.advancedSettings}
                                >
                                    <SettingsIcon className="w-4 h-4" />
                                </button>
                            </div>
                            
                            {/* System Prompt Toggle */}
                            <button 
                                onClick={() => setShowSystemPromptSettings(!showSystemPromptSettings)}
                                className="text-[10px] text-emerald-600 hover:text-emerald-800 text-left underline decoration-dotted ml-1"
                            >
                                {t.systemPrompt}: {selectedSystemPreset === -1 ? t.custom : SYSTEM_PROMPT_PRESETS[selectedSystemPreset]?.label || t.custom}
                            </button>
                         </div>
                    </div>
                    <button onClick={clearChat} className="text-xs text-emerald-600 hover:text-red-500 transition-colors px-3 py-1 rounded-full hover:bg-red-50">
                        {t.clearChat}
                    </button>

                    {/* System Prompt Dropdown Panel */}
                    {showSystemPromptSettings && (
                        <div className="absolute top-full left-4 bg-white/95 backdrop-blur-xl border border-emerald-100 rounded-2xl shadow-xl p-4 w-72 md:w-80 mt-2 z-50 animate-in fade-in slide-in-from-top-2">
                             <h4 className="text-xs font-bold text-emerald-800 mb-2 uppercase tracking-wide">{t.systemPrompt}</h4>
                             <CustomSelect
                                value={selectedSystemPreset}
                                onChange={(val) => {
                                    const idx = Number(val);
                                    setSelectedSystemPreset(idx);
                                    if (idx !== -1) {
                                        setSystemPrompt(SYSTEM_PROMPT_PRESETS[idx].value);
                                    }
                                }}
                                options={[
                                    ...SYSTEM_PROMPT_PRESETS.map((p, i) => ({ value: i, label: p.label })),
                                    { value: -1, label: t.custom }
                                ]}
                                className="mb-2"
                             />
                             <textarea
                                value={systemPrompt}
                                onChange={(e) => {
                                    setSystemPrompt(e.target.value);
                                    setSelectedSystemPreset(-1); // Switch to custom if user types
                                }}
                                placeholder="Enter custom system prompt..."
                                className="w-full h-24 p-2 text-xs rounded-lg border border-emerald-100 bg-emerald-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-100 resize-none"
                             />
                             <div className="flex justify-end mt-2">
                                 <button 
                                    onClick={() => setShowSystemPromptSettings(false)}
                                    className="px-3 py-1 text-xs bg-emerald-600 text-white rounded-full hover:bg-emerald-700"
                                 >
                                     Done
                                 </button>
                             </div>
                        </div>
                    )}

                    {/* Advanced Settings Panel */}
                    {showAdvancedSettings && (
                        <div className="absolute top-full left-52 bg-white/95 backdrop-blur-xl border border-emerald-100 rounded-2xl shadow-xl p-4 w-64 mt-2 z-50 animate-in fade-in slide-in-from-top-2">
                            <h4 className="text-xs font-bold text-emerald-800 mb-4 uppercase tracking-wide">{t.advancedSettings}</h4>
                            
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-xs mb-1">
                                        <label className="text-emerald-700">{t.temperature}</label>
                                        <span className="font-mono text-emerald-500">{temperature}</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="0" 
                                        max="2" 
                                        step="0.1" 
                                        value={temperature}
                                        onChange={(e) => setTemperature(parseFloat(e.target.value))}
                                        className="w-full accent-emerald-500 h-1 bg-emerald-100 rounded-lg appearance-none cursor-pointer"
                                    />
                                </div>
                                <div>
                                    <div className="flex justify-between text-xs mb-1">
                                        <label className="text-emerald-700">{t.topP}</label>
                                        <span className="font-mono text-emerald-500">{topP}</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="0" 
                                        max="1" 
                                        step="0.05" 
                                        value={topP}
                                        onChange={(e) => setTopP(parseFloat(e.target.value))}
                                        className="w-full accent-emerald-500 h-1 bg-emerald-100 rounded-lg appearance-none cursor-pointer"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                 </div>

                 <div ref={chatListRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-white/30">
                    {chatMessages.length === 0 && (
                        <div className="h-full flex items-center justify-center opacity-30 flex-col gap-4">
                             <div className="w-16 h-16 rounded-full bg-emerald-200 flex items-center justify-center opacity-50 grayscale">
                                <img src="/assets/avatar.jpg" className="w-full h-full object-cover rounded-full mix-blend-multiply" />
                             </div>
                            <p className="font-serif italic text-emerald-800">Hello, I am Orime. How can I help you?</p>
                        </div>
                    )}
                    {chatMessages.map((m, i) => {
                        const isUser = m.role === 'user';
                        return (
                             <div key={i} className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 fade-in duration-300`}>
                                 {!isUser && (
                                     <div className="w-8 h-8 rounded-full overflow-hidden mr-2 mt-1 shadow-sm shrink-0 border border-white">
                                         <img src="/assets/avatar.jpg" alt="AI" className="w-full h-full object-cover" />
                                     </div>
                                 )}
                                 <div className={`
                                    max-w-[80%] p-5 rounded-2xl shadow-sm text-sm leading-relaxed
                                    ${isUser 
                                        ? 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-tr-none' 
                                        : 'bg-white border border-emerald-100 text-emerald-900 rounded-tl-none'
                                    }
                                 `}>
                                     {m.content}
                                 </div>
                             </div>
                        );
                    })}
                 </div>

                 <div className="p-6 bg-white/60 border-t border-emerald-100/50">
                    <div className="relative">
                        <textarea
                            value={chatPrompt}
                            onChange={(e) => setChatPrompt(e.target.value)}
                            onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleAsk();
                            }
                            }}
                            placeholder={t.chatPromptPlaceholder}
                            className="w-full min-h-[60px] max-h-[120px] pl-5 pr-32 py-4 rounded-3xl solar-input shadow-inner resize-none focus:ring-0"
                            style={{ paddingBottom: '3.5rem' }} 
                        />
                        <div className="absolute right-3 bottom-3 flex gap-2">
                             {chatLoading && (
                                <button
                                    onClick={handleCancelChat}
                                    className="p-2 rounded-full text-red-500 hover:bg-red-50 transition-colors"
                                >
                                    <div className="w-5 h-5 border-2 border-red-400 rounded-full flex items-center justify-center">
                                        <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                                    </div>
                                </button>
                             )}
                            <button
                                onClick={handleAsk}
                                disabled={chatLoading || !chatPrompt.trim()}
                                className="h-9 px-5 rounded-full bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-600/20 transition-all flex items-center uppercase tracking-wide"
                            >
                                {t.askButton}
                            </button>
                        </div>
                    </div>
                 </div>
             </section>
        )}

      </main>

        {/* History Gallery (Bottom Flow) */}
        {history.length > 0 && activeTab === 'image' && (
             <section className="w-full max-w-6xl mt-12 mb-12 animate-in fade-in slide-in-from-bottom-8">
                 <div className="flex items-center justify-between mb-6 px-4">
                     <h3 className="text-xl font-serif text-emerald-900 flex items-center gap-2">
                        <span className="w-2 h-8 bg-emerald-400 rounded-full"></span>
                        {t.recentGenerations}
                     </h3>
                     <button onClick={clearHistory} className="text-sm text-emerald-600/60 hover:text-red-500 transition-colors flex items-center gap-1">
                         <TrashIcon className="w-4 h-4" />
                         {t.clearHistory}
                     </button>
                 </div>
                 {/* Replaced overflow-x-auto with flex-wrap for wrapping layout */}
                 <div className="flex flex-wrap gap-4 px-4 justify-center md:justify-start">
                     {history.map((img, idx) => (
                         <div 
                            key={img.id || idx} // Use id for key if available, fallback to index
                            onClick={() => setViewingImage(img)}
                            className={`
                                relative cursor-pointer group rounded-3xl overflow-hidden shadow-lg border-4 transition-all duration-300 w-48 h-48 flex-shrink-0
                                ${img.status === 'pending' ? 'border-emerald-100 bg-emerald-50' : 'border-white hover:-translate-y-2 shadow-emerald-900/5'}
                            `}
                        >
                            {img.status === 'success' ? (
                                <>
                                    <img src={img.url} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                    <div className="absolute inset-0 bg-emerald-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <span className="text-white text-xs font-medium bg-black/20 backdrop-blur-sm px-3 py-1 rounded-full border border-white/30">View</span>
                                    </div>
                                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                        <button 
                                            onClick={(e) => deleteHistoryItem(e, idx)}
                                            className="p-1.5 bg-red-500/80 text-white rounded-full hover:bg-red-600 backdrop-blur-sm"
                                        >
                                            <TrashIcon className="w-3 h-3" />
                                        </button>
                                    </div>
                                </>
                            ) : img.status === 'error' ? (
                                <div className="w-full h-full flex flex-col items-center justify-center text-red-400 p-2 text-center bg-red-50">
                                    <AlertCircleIcon className="w-8 h-8 mb-2" />
                                    <span className="text-[10px] font-medium leading-tight">Failed</span>
                                    <div className="absolute top-2 right-2">
                                        <button 
                                            onClick={(e) => deleteHistoryItem(e, idx)}
                                            className="p-1.5 bg-red-500/20 text-red-500 rounded-full hover:bg-red-500 hover:text-white"
                                        >
                                            <TrashIcon className="w-3 h-3" />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-emerald-400 bg-emerald-50/50">
                                    <div className="w-8 h-8 border-2 border-emerald-200 border-t-emerald-500 rounded-full animate-spin mb-2"></div>
                                    <span className="text-[10px] font-medium uppercase tracking-widest text-emerald-600/60">Generating</span>
                                </div>
                            )}
                        </div>
                     ))}
                 </div>
             </section>
        )}

      {/* Footer */}
      <footer className="w-full text-center py-8 text-emerald-800/40 text-sm font-serif italic">
          <p>{t.footer}</p>
      </footer>

      <ImagePreviewModal 
        image={viewingImage}
        isOpen={!!viewingImage}
        onClose={() => setViewingImage(null)}
        onGenerateAgain={handleGenerateAgain}
      />

    </div>
  );
}