import { useState } from 'react';
import axios from 'axios';

export const useInference = () => {
  const [data, setData] = useState({
    status: "Awaiting Input",
    confidence: 0,
    latency: 0,
    isAuthentic: null,
    isProcessing: false
  });

  const analyzeVideo = async (videoFile) => {
    setData(prev => ({ ...prev, isProcessing: true, status: "Analyzing..." }));
    
    const formData = new FormData();
    formData.append("file", videoFile);

    try {
      // Using 127.0.0.1 to bypass Windows localhost resolution issues
      const response = await axios.post("http://127.0.0.1:8000/verify-video", formData);      
      setData({
        status: response.data.status,
        confidence: response.data.confidence,
        latency: response.data.latency_ms,
        isAuthentic: response.data.status === "Authentic",
        isProcessing: false
      });
    } catch (error) {
      console.error("Inference Error:", error);
      setData({
        status: "Backend Error",
        confidence: 0,
        latency: 0,
        isAuthentic: null,
        isProcessing: false
      });
    }
  };

  return { data, analyzeVideo };
};