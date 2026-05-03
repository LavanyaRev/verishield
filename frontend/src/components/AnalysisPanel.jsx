import React from 'react';
import { Activity, ShieldCheck, ShieldAlert, Cpu } from 'lucide-react';

export const AnalysisPanel = ({ confidence, isAuthentic, latency }) => {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-3xl p-6 h-full">
      <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
        <Activity className="text-blue-400" size={20} />
        Analysis Results
      </h3>

      {/* Confidence Meter */}
      <div className="mb-8">
        <div className="flex justify-between text-xs text-slate-400 mb-2 font-mono uppercase tracking-widest">
          <span>Authenticity Confidence</span>
          <span>{confidence}%</span>
        </div>
        <div className="h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
          <div 
            className={`h-full transition-all duration-1000 ease-out ${
              isAuthentic ? 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.5)]' : 'bg-red-500'
            }`}
            style={{ width: `${confidence}%` }}
          />
        </div>
      </div>

      {/* Hardware Telemetry Section */}
      <div className="bg-slate-900/80 rounded-2xl p-5 border border-slate-700/50 space-y-4">
        <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">
          <Cpu size={12} />
          Hardware Telemetry
        </div>

        <div className="grid grid-cols-1 gap-3">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-400">GPU:</span>
            <span className="text-blue-400 font-bold">Intel Iris Xe</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-400">Optimization:</span>
            <span className="text-green-400 font-mono text-xs">OpenVINO FP16</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-400">Latency:</span>
            <span className="text-slate-200 font-mono">{latency}ms</span>
          </div>
        </div>
      </div>

      {/* Security Recommendation */}
      {isAuthentic !== null && (
        <div className={`mt-6 p-4 rounded-xl border flex items-start gap-3 ${
          isAuthentic ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'
        }`}>
          {isAuthentic ? (
            <ShieldCheck className="text-green-500 shrink-0" />
          ) : (
            <ShieldAlert className="text-red-500 shrink-0" />
          )}
          <div>
            <p className="text-sm font-bold">{isAuthentic ? "Media Verified" : "Potential Deepfake"}</p>
            <p className="text-xs text-slate-400 mt-1">
              {isAuthentic 
                ? "The temporal consistency and biometric markers align with authentic footage." 
                : "Significant artifact detection in the facial frequency domain suggests manipulation."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};