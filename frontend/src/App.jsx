import React, { useState, useRef } from 'react';
import { ShieldCheck, ShieldAlert, Lock, Zap, Upload, FileVideo, RefreshCw } from 'lucide-react';
import axios from 'axios';
import { AnalysisPanel } from './components/AnalysisPanel';

function App() {
  const [isUploading, setIsUploading] = useState(false);
  const [videoPreview, setVideoPreview] = useState(null);
  const [results, setResults] = useState({
    status: "Awaiting Input",
    confidence: 0,
    latency: 0,
    isAuthentic: null
  });

  const fileInputRef = useRef(null);

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Create a local preview URL
    setVideoPreview(URL.createObjectURL(file));
    setIsUploading(true);
    setResults(prev => ({ ...prev, status: "Analyzing Video..." }));

    const formData = new FormData();
    formData.append("file", file);

    try {
      // Pointing to the new video analysis endpoint
      const response = await axios.post("http://127.0.0.1:8000/verify-video", formData);
      
      setResults({
        status: response.data.status,
        confidence: response.data.confidence,
        latency: response.data.latency_ms,
        isAuthentic: response.data.status === "Authentic"
      });
    } catch (error) {
      console.error("Analysis failed:", error);
      setResults(prev => ({ ...prev, status: "Analysis Failed", isAuthentic: null }));
    } finally {
      setIsUploading(false);
    }
  };

  const triggerUpload = () => fileInputRef.current.click();

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6">
      {/* Header */}
      <header className="flex justify-between items-center mb-8 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <ShieldCheck className="text-white" size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tighter uppercase">VeriShield</h1>
            <p className="text-xs text-slate-500 font-mono italic">Hybrid AI Media Protection</p>
          </div>
        </div>
        <div className="hidden md:flex gap-4">
          <div className="flex items-center gap-2 bg-slate-800 px-3 py-1 rounded-md border border-slate-700">
            <Zap size={14} className="text-yellow-400" />
            <span className="text-xs font-medium">OpenVINO™ Optimized</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Media Processing Area */}
        <div className="lg:col-span-2 space-y-4">
          <div className="relative rounded-3xl overflow-hidden border-4 border-slate-800 bg-black shadow-2xl aspect-video flex items-center justify-center">
            
            {videoPreview ? (
              <video 
                src={videoPreview} 
                controls 
                className="w-full h-full object-contain"
              />
            ) : (
              <div 
                onClick={triggerUpload}
                className="flex flex-col items-center gap-4 cursor-pointer group p-12 transition-all"
              >
                <div className="p-6 rounded-full bg-slate-800 group-hover:bg-blue-600/20 group-hover:scale-110 transition-all border border-slate-700 group-hover:border-blue-500">
                  <Upload className="text-slate-400 group-hover:text-blue-400" size={48} />
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-slate-300">Upload Media for Analysis</p>
                  <p className="text-sm text-slate-500 font-mono mt-2">MP4, MKV, or MOV accepted</p>
                </div>
              </div>
            )}

            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="video/*"
              className="hidden"
            />
            
            {/* Real-time Status Badge */}
            <div className={`absolute top-6 left-6 px-6 py-3 rounded-2xl backdrop-blur-md shadow-2xl border flex items-center gap-3 transition-all duration-300 ${
              results.isAuthentic === true 
                ? 'bg-green-500/20 border-green-500 text-green-400' 
                : results.isAuthentic === false 
                ? 'bg-red-500/20 border-red-500 text-red-400' 
                : 'bg-slate-800/80 border-slate-600 text-slate-300'
            }`}>
              {isUploading ? (
                <RefreshCw className="animate-spin" />
              ) : results.isAuthentic === true ? (
                <ShieldCheck />
              ) : results.isAuthentic === false ? (
                <ShieldAlert />
              ) : (
                <Lock />
              )}
              <span className="font-bold text-lg tracking-wide uppercase">
                {results.status}
              </span>
            </div>
          </div>
          
          <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <FileVideo size={18} className="text-blue-400" />
              Temporal Sequencing Mode Active
            </div>
            <button 
              onClick={() => {setVideoPreview(null); setResults({status: "Awaiting Input", confidence: 0, latency: 0, isAuthentic: null})}}
              className="text-slate-500 hover:text-white text-xs font-mono transition-colors"
            >
              [ CLEAR_SESSION ]
            </button>
          </div>
        </div>

        {/* Right Column: Telemetry & Hybrid AI Panel */}
        <div className="space-y-6">
          <AnalysisPanel 
            confidence={results.confidence} 
            isAuthentic={results.isAuthentic} 
            latency={results.latency} 
          />
        </div>
      </main>
    </div>
  );
}

export default App;