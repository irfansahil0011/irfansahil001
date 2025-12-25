
import React, { useState, useEffect, useCallback } from 'react';
import { AudioConfig, AudioState } from './types';
import { audioEngine } from './services/audioEngine';
import Visualizer from './components/Visualizer';
import ControlSlider from './components/ControlSlider';
import { GoogleGenAI } from "@google/genai";

const App: React.FC = () => {
  const [config, setConfig] = useState<AudioConfig>({
    gain: 100, // Default 1x
    sharpness: 65,
    crispness: 55,
    noiseSuppression: false,
  });
  const [state, setState] = useState<AudioState>(AudioState.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [showWarning, setShowWarning] = useState(true);

  useEffect(() => {
    if (state === AudioState.ACTIVE) {
      audioEngine.updateConfig(config);
    }
  }, [config, state]);

  const togglePower = useCallback(async () => {
    if (state === AudioState.ACTIVE) {
      audioEngine.stop();
      setState(AudioState.IDLE);
    } else {
      setState(AudioState.CONNECTING);
      try {
        await audioEngine.start();
        audioEngine.updateConfig(config);
        setState(AudioState.ACTIVE);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Microphone access denied');
        setState(AudioState.ERROR);
      }
    }
  }, [state, config]);

  const handleSmartAnalyze = async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: "Suggest settings for an 'Ultra Clear Vocal' app. Gain is 0-2000, Sharpness 0-100, Crispness 0-100. Provide a JSON response: {\"gain\": 1500, \"sharpness\": 95, \"crispness\": 85}",
      });
      
      const cleanJson = response.text.replace(/```json|```/g, '').trim();
      const suggested = JSON.parse(cleanJson);
      
      setConfig(prev => ({
        ...prev,
        gain: suggested.gain || prev.gain,
        sharpness: suggested.sharpness || prev.sharpness,
        crispness: suggested.crispness || prev.crispness
      }));
    } catch (e) {
      console.error("AI Assistant failed", e);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 max-w-md mx-auto relative pb-32">
      <header className="w-full py-8 text-center">
        <h1 className="text-3xl font-display font-bold text-white tracking-tighter italic">
          HYPER<span className="text-red-500">VOICE</span> ULTRA
        </h1>
        <p className="text-zinc-500 text-[10px] mt-1 uppercase tracking-widest italic">Extreme 2000% Master Engine</p>
      </header>

      {showWarning && (
        <div className="fixed inset-0 z-50 bg-black/98 flex items-center justify-center p-6 text-center backdrop-blur-xl">
          <div className="bg-zinc-900 border-2 border-red-600 p-8 rounded-2xl shadow-[0_0_80px_rgba(220,38,38,0.4)] max-w-sm">
            <div className="text-red-600 text-7xl mb-4 animate-bounce">⚠️</div>
            <h2 className="text-2xl font-display font-bold mb-4 text-white">2000% BOOST ALERT</h2>
            <p className="text-zinc-400 mb-6 leading-relaxed">
              Master Volume reaches <span className="text-red-500 font-bold underline">2000 units</span>. 
              Speaker output will result in instant feedback loops. Use headphones for a clean, loud experience.
            </p>
            <button 
              onClick={() => setShowWarning(false)}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl transition-all active:scale-90 border-b-4 border-red-800"
            >
              I HAVE HEADPHONES READY
            </button>
          </div>
        </div>
      )}

      <Visualizer 
        analyser={audioEngine.getAnalyser()} 
        isActive={state === AudioState.ACTIVE} 
      />

      <div className="w-full mt-8 bg-zinc-900/90 p-6 rounded-3xl border border-zinc-800 shadow-2xl backdrop-blur-md">
        
        {/* Master Volume (0-2000) */}
        <ControlSlider 
          label="MASTER VOLUME BOOST" 
          value={config.gain}
          min={0}
          max={2000}
          step={5}
          suffix=""
          colorClass="bg-red-600"
          onChange={(val) => setConfig(c => ({...c, gain: val}))}
        />

        <div className="grid grid-cols-1 gap-2">
          {/* Sharpness */}
          <ControlSlider 
            label="Karakk Sharpness (EQ)" 
            value={config.sharpness}
            min={0}
            max={100}
            suffix="%"
            colorClass="bg-blue-600"
            onChange={(val) => setConfig(c => ({...c, sharpness: val}))}
          />

          {/* Crispness */}
          <ControlSlider 
            label="Crispy Clarity (Comp)" 
            value={config.crispness}
            min={0}
            max={100}
            suffix="%"
            colorClass="bg-purple-600"
            onChange={(val) => setConfig(c => ({...c, crispness: val}))}
          />
        </div>

        <button 
          onClick={handleSmartAnalyze}
          className="w-full flex items-center justify-center gap-2 py-4 bg-zinc-800 hover:bg-zinc-700 text-red-500 rounded-xl transition-all border border-zinc-700 mt-6 text-xs font-black uppercase tracking-[0.2em]"
        >
          <span className="animate-pulse shadow-red-500">🔥</span> GET 2000% PRO PRESET
        </button>
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-900/40 border border-red-600 rounded-lg text-red-400 text-sm text-center font-black animate-pulse">
          {error}
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black via-black/90 to-transparent pointer-events-none">
        <div className="max-w-md mx-auto pointer-events-auto">
          <button 
            onClick={togglePower}
            disabled={state === AudioState.CONNECTING}
            className={`w-full py-6 rounded-[2rem] font-display font-black text-2xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] transition-all flex flex-col items-center justify-center active:scale-95 border-t border-white/10 ${
              state === AudioState.ACTIVE 
                ? 'bg-red-700 text-white shadow-red-900/40' 
                : 'bg-emerald-500 text-black shadow-emerald-900/40'
            }`}
          >
            {state === AudioState.CONNECTING ? (
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-current"></div>
            ) : (
              <>
                <span>{state === AudioState.ACTIVE ? 'STOP BOOST' : 'START 2000% ENGINE'}</span>
                <span className="text-[10px] opacity-80 tracking-[0.3em] font-sans">FULL LOUD - KARAKK SOUND</span>
              </>
            )}
          </button>
        </div>
      </div>

      <footer className="mt-12 text-zinc-700 text-[10px] text-center px-8 uppercase tracking-[0.25em] pb-12 leading-relaxed">
        Extreme Loudness 2000 <br/> Pure Vocal Definition & Crisp Clarity
      </footer>
    </div>
  );
};

export default App;
