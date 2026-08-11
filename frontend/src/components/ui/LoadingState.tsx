import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  variant?: 'spinner' | 'skeleton-cards' | 'skeleton-metrics';
  count?: number;
  className?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  variant = 'spinner',
  count = 3,
  className = ''
}) => {
  if (variant === 'spinner') {
    return (
      <div className={`flex items-center justify-center min-h-[200px] ${className}`}>
        <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
      </div>
    );
  }

  if (variant === 'skeleton-metrics') {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-4 gap-4 ${className}`}>
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="glass-panel p-5 rounded-2xl animate-pulse flex justify-between items-center">
            <div className="space-y-2.5 flex-1 pr-4">
              <div className="h-3.5 bg-white/5 rounded w-2/3" />
              <div className="h-7 bg-white/10 rounded w-1/2" />
              <div className="h-3 bg-white/5 rounded w-3/4" />
            </div>
            <div className="w-12 h-12 bg-white/5 rounded-xl shrink-0" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 ${className}`}>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="glass-panel p-6 rounded-2xl animate-pulse space-y-4">
          <div className="flex justify-between items-start">
            <div className="space-y-2 flex-1">
              <div className="h-5 bg-white/10 rounded w-2/3" />
              <div className="h-3 bg-white/5 rounded w-1/3" />
            </div>
            <div className="w-8 h-8 bg-white/5 rounded-lg shrink-0" />
          </div>
          <div className="h-3 bg-white/5 rounded w-full" />
          <div className="h-3 bg-white/5 rounded w-4/5" />
          <div className="border-t border-white/5 pt-4 flex justify-between">
            <div className="h-4 bg-white/10 rounded w-1/3" />
            <div className="h-6 bg-white/10 rounded w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
};
export default LoadingState;
