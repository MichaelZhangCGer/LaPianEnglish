
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { SubtitleItem } from '../types';
import { ArrowLeft, BrainCircuit, Maximize, Settings, SkipBack, SkipForward, Play, Pause, X } from 'lucide-react';
import { addStudyTime } from '../services/statsService';
import { geminiService } from '../services/geminiService';

interface Props {
  videoFile: File;
  subtitles: SubtitleItem[];
  onBack: () => void;
}

const PlayerScreen: React.FC<Props> = ({ videoFile, subtitles, onBack }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeSubRef = useRef<HTMLDivElement>(null);

  const [currentTime, setCurrentTime] = useState(0);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');

  useEffect(() => {
    const url = URL.createObjectURL(videoFile);
    setVideoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [videoFile]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      const timeMs = video.currentTime * 1000;
      setCurrentTime(timeMs);
      const idx = subtitles.findIndex(s => timeMs >= s.startTime && timeMs <= s.endTime);
      if (idx !== -1 && idx !== activeIdx) setActiveIdx(idx);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    return () => video.removeEventListener('timeupdate', handleTimeUpdate);
  }, [subtitles, activeIdx]);

  useEffect(() => {
    if (activeSubRef.current && scrollRef.current) {
      activeSubRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [activeIdx]);

  useEffect(() => {
    let interval: any;
    if (isPlaying) interval = setInterval(() => addStudyTime(1000), 1000);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleSubtitleClick = (startTime: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = startTime / 1000;
      videoRef.current.play();
    }
  };

  const handleExplain = async (e: React.MouseEvent, subtitle: SubtitleItem) => {
    e.stopPropagation();
    setIsExplaining(true);
    setExplanation(null);
    const contextBefore = activeIdx > 0 ? subtitles[activeIdx - 1].text : undefined;
    const contextAfter = activeIdx < subtitles.length - 1 ? subtitles[activeIdx + 1].text : undefined;
    const result = await geminiService.explainSubtitle(subtitle.text, contextBefore, contextAfter);
    setExplanation(result);
    setIsExplaining(false);
  };

  return (
    <div className="flex flex-col h-full bg-black overflow-hidden relative safe-top safe-bottom">
      {/* Top Header Overlay - Condensed for Mobile */}
      <div className="absolute top-2 left-2 right-2 z-50 flex items-center justify-between p-2 pointer-events-none">
        <button 
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-slate-900/80 backdrop-blur-md flex items-center justify-center text-white pointer-events-auto active:scale-95 transition-transform"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-800 max-w-[60%] overflow-hidden whitespace-nowrap text-ellipsis pointer-events-auto">
          <span className="text-white font-medium text-xs md:text-sm">{videoFile.name}</span>
        </div>
        <div className="w-10 h-10" /> {/* Spacer */}
      </div>

      {/* Video Viewport (Reduced for Mobile Height) */}
      <div className="h-[35%] md:h-[40%] bg-black relative group flex items-center justify-center">
        <video 
          ref={videoRef}
          src={videoUrl}
          playsInline
          className="h-full w-full object-contain"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />
        <div 
          className="absolute inset-0 flex items-center justify-center bg-black/10 active:bg-black/20 cursor-pointer transition-colors"
          onClick={() => videoRef.current && (videoRef.current.paused ? videoRef.current.play() : videoRef.current.pause())}
        >
          {!isPlaying && <Play size={48} fill="white" className="text-white drop-shadow-lg" />}
        </div>
      </div>

      {/* Subtitles Area (Adjusted for Mobile) */}
      <div className="flex-1 overflow-hidden flex flex-col bg-slate-950 border-t border-slate-800 rounded-t-3xl -mt-4 z-10 shadow-2xl">
        <div className="h-1 w-12 bg-slate-800 rounded-full mx-auto mt-2 mb-1" /> {/* Drag Handle Vis */}
        
        <div className="px-4 py-2 bg-slate-900/30 flex items-center justify-between border-b border-slate-800/50">
          <div className="flex gap-4">
            <button className="text-slate-500 active:text-white"><SkipBack size={18} /></button>
            <button className="text-slate-500 active:text-white"><SkipForward size={18} /></button>
          </div>
          <div className="text-[10px] md:text-xs font-mono text-slate-500 uppercase tracking-tighter">
            {Math.floor(currentTime / 1000)}s / {Math.floor((videoRef.current?.duration || 0))}s
          </div>
          <button className="text-slate-500 active:text-white"><Settings size={18} /></button>
        </div>

        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 md:px-6 py-6 md:py-12 space-y-6 md:space-y-8 scroll-smooth"
        >
          {subtitles.map((sub, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div 
                key={sub.id}
                ref={isActive ? activeSubRef : null}
                onClick={() => handleSubtitleClick(sub.startTime)}
                className={`group relative flex flex-col cursor-pointer transition-all duration-500 active:opacity-70 ${isActive ? 'scale-[1.02] transform' : 'opacity-30'}`}
              >
                <div className="flex items-start gap-3 md:gap-4">
                  <div className={`mt-1.5 flex-shrink-0 w-0.5 md:w-1 h-6 md:h-8 rounded-full transition-colors ${isActive ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]' : 'bg-slate-800'}`} />
                  <div className="flex-1">
                    <p className={`font-bold leading-snug transition-all duration-300 ${isActive ? 'text-2xl md:text-4xl text-white' : 'text-lg md:text-2xl text-slate-300'}`}>
                      {sub.text}
                    </p>
                  </div>
                  {isActive && (
                    <button 
                      onClick={(e) => handleExplain(e, sub)}
                      className="mt-1 p-2.5 rounded-xl bg-red-600/20 text-red-500 active:bg-red-600 active:text-white transition-all shadow-md"
                    >
                      <BrainCircuit size={18} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          <div className="h-24" /> {/* Spacer for bottom scroll padding */}
        </div>
      </div>

      {/* AI Explanation - Bottom Sheet for Mobile */}
      {(isExplaining || explanation) && (
        <div className="absolute inset-0 z-[100] flex items-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { setExplanation(null); setIsExplaining(false); }} />
          <div className="relative w-full bg-slate-900 rounded-t-3xl shadow-2xl border-t border-slate-800 transform transition-transform duration-300 translate-y-0">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BrainCircuit className="text-red-500" size={20} />
                <span className="font-bold text-sm text-slate-200">AI Teacher Insights</span>
              </div>
              <button 
                onClick={() => { setExplanation(null); setIsExplaining(false); }}
                className="p-1 rounded-full bg-slate-800 text-slate-400"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 max-h-[60vh] overflow-y-auto text-slate-300 text-base leading-relaxed">
              {isExplaining ? (
                <div className="flex flex-col items-center justify-center py-12 gap-4">
                  <div className="w-10 h-10 border-3 border-red-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-slate-400 animate-pulse">Deep analyzing...</p>
                </div>
              ) : (
                <div className="prose prose-invert prose-red whitespace-pre-wrap">
                  {explanation}
                </div>
              )}
            </div>
            
            <div className="p-4 bg-slate-950/80 text-[10px] text-slate-500 text-center uppercase tracking-widest pb-8 md:pb-4">
              Lapian English Intelligence
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlayerScreen;
