'use client';

import { usePerformance } from '@/lib/performance-context';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Zap, ZapOff, Info, Cpu, HardDrive, Wifi, Monitor } from 'lucide-react';

export function PerformanceToggle() {
  const { performanceMode, togglePerformanceMode, deviceInfo, autoDetected } = usePerformance();

  const getConnectionIcon = (speed) => {
    if (speed === 'slow') return '🐌';
    if (speed === 'medium') return '🚗';
    return '🚀';
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          size="sm"
          className={`relative ${
            performanceMode 
              ? 'bg-green-50 dark:bg-green-900/20 border-green-300 dark:border-green-800' 
              : ''
          }`}
        >
          {performanceMode ? (
            <Zap className="w-4 h-4 mr-2 text-green-600 dark:text-green-400" />
          ) : (
            <ZapOff className="w-4 h-4 mr-2" />
          )}
          <span className="hidden sm:inline">
            {performanceMode ? 'Performance' : 'Standard'}
          </span>
          {autoDetected && (
            <Badge variant="secondary" className="ml-2 text-xs">Auto</Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center gap-2">
          <Zap className="w-4 h-4" />
          Performance Mode
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {/* Toggle Options */}
        <DropdownMenuItem onClick={() => togglePerformanceMode(true)}>
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-green-500" />
              <span>Performance Mode</span>
            </div>
            {performanceMode && (
              <Badge variant="default" className="text-xs">Active</Badge>
            )}
          </div>
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={() => togglePerformanceMode(false)}>
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <ZapOff className="w-4 h-4" />
              <span>Standard Mode</span>
            </div>
            {!performanceMode && (
              <Badge variant="default" className="text-xs">Active</Badge>
            )}
          </div>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        {/* Device Info */}
        {deviceInfo && (
          <>
            <DropdownMenuLabel className="flex items-center gap-2 text-xs text-gray-500">
              <Info className="w-3 h-3" />
              Device Information
            </DropdownMenuLabel>
            
            <div className="px-2 py-2 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Cpu className="w-3 h-3" />
                  <span>CPU Cores</span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {deviceInfo.cpuCores || 'Unknown'}
                </Badge>
              </div>
              
              {deviceInfo.memory > 0 && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <HardDrive className="w-3 h-3" />
                    <span>RAM</span>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {deviceInfo.memory}GB
                  </Badge>
                </div>
              )}
              
              {deviceInfo.connection !== 'unknown' && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <Wifi className="w-3 h-3" />
                    <span>Connection</span>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {getConnectionIcon(deviceInfo.connection)} {deviceInfo.connection}
                  </Badge>
                </div>
              )}
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Monitor className="w-3 h-3" />
                  <span>Screen</span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {deviceInfo.screenSize}px
                </Badge>
              </div>
            </div>
            
            {autoDetected && (
              <div className="px-2 py-2">
                <div className="flex items-start gap-2 p-2 bg-green-50 dark:bg-green-900/20 rounded-md">
                  <Info className="w-4 h-4 text-green-600 dark:text-green-400 mt-0.5" />
                  <p className="text-xs text-green-700 dark:text-green-300">
                    Performance mode was automatically enabled to ensure smooth experience on your device.
                  </p>
                </div>
              </div>
            )}
          </>
        )}
        
        <DropdownMenuSeparator />
        
        {/* Info */}
        <div className="px-2 py-2">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {performanceMode 
              ? '⚡ Animations and heavy effects are disabled for better performance.'
              : '✨ All visual effects are enabled.'}
          </p>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
