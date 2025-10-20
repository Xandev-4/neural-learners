'use client';

import { createContext, useContext, useState, useEffect } from 'react';

const PerformanceContext = createContext();

export function PerformanceProvider({ children }) {
  const [performanceMode, setPerformanceMode] = useState(false);
  const [deviceInfo, setDeviceInfo] = useState(null);
  const [autoDetected, setAutoDetected] = useState(false);

  useEffect(() => {
    // Check if user has a saved preference
    const savedPreference = localStorage.getItem('performance-mode');
    
    if (savedPreference !== null) {
      const isEnabled = savedPreference === 'true';
      setPerformanceMode(isEnabled);
      applyPerformanceMode(isEnabled);
      return;
    }

    // Auto-detect device capabilities
    detectDeviceCapabilities();
  }, []);

  const detectDeviceCapabilities = () => {
    const info = {
      cpuCores: navigator.hardwareConcurrency || 0,
      memory: navigator.deviceMemory || 0,
      connection: getConnectionSpeed(),
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
      screenSize: window.innerWidth,
    };

    setDeviceInfo(info);

    // Determine if device is low-end
    const isLowEnd = 
      info.cpuCores <= 4 || 
      info.memory <= 4 || 
      info.connection === 'slow' ||
      info.reducedMotion ||
      (info.isMobile && info.cpuCores <= 4);

    if (isLowEnd) {
      setPerformanceMode(true);
      setAutoDetected(true);
      applyPerformanceMode(true);
      
      // Show notification to user
      console.log('Performance mode auto-enabled for optimal experience');
    }
  };

  const getConnectionSpeed = () => {
    if (!navigator.connection) return 'unknown';
    
    const connection = navigator.connection;
    const effectiveType = connection.effectiveType;
    
    // Map connection types to speed categories
    if (effectiveType === 'slow-2g' || effectiveType === '2g') return 'slow';
    if (effectiveType === '3g') return 'medium';
    return 'fast';
  };

  const applyPerformanceMode = (enabled) => {
    if (enabled) {
      document.documentElement.classList.add('performance-mode');
    } else {
      document.documentElement.classList.remove('performance-mode');
    }
  };

  const togglePerformanceMode = (forceValue) => {
    const newValue = forceValue !== undefined ? forceValue : !performanceMode;
    
    setPerformanceMode(newValue);
    setAutoDetected(false); // User made manual choice
    applyPerformanceMode(newValue);
    
    // Save preference
    localStorage.setItem('performance-mode', newValue.toString());
  };

  return (
    <PerformanceContext.Provider 
      value={{ 
        performanceMode, 
        togglePerformanceMode, 
        deviceInfo,
        autoDetected 
      }}
    >
      {children}
    </PerformanceContext.Provider>
  );
}

export const usePerformance = () => {
  const context = useContext(PerformanceContext);
  if (!context) {
    throw new Error('usePerformance must be used within PerformanceProvider');
  }
  return context;
};
