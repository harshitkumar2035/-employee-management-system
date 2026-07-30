import React from 'react';
import { Link } from 'react-router-dom';
import { ServerCrash, RefreshCw } from 'lucide-react';
import { Button } from '@/components/common/Button';

export const ServerErrorPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
      <div className="p-6 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-3xl mb-6 shadow-2xl">
        <ServerCrash className="w-16 h-16" />
      </div>
      <h1 className="text-7xl font-extrabold bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent mb-2">
        500
      </h1>
      <h2 className="text-2xl font-bold text-slate-100 mb-2">Internal Server Error</h2>
      <p className="text-slate-400 max-w-md mb-8">
        An unexpected server exception occurred while processing your request. Please try refreshing.
      </p>
      <Button variant="primary" icon={RefreshCw} onClick={() => window.location.reload()}>
        Reload Page
      </Button>
    </div>
  );
};
