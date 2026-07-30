import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion, Home } from 'lucide-react';
import { Button } from '@/components/common/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
      <div className="p-6 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-3xl mb-6 shadow-2xl">
        <FileQuestion className="w-16 h-16 animate-bounce" />
      </div>
      <h1 className="text-7xl font-extrabold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-2">
        404
      </h1>
      <h2 className="text-2xl font-bold text-slate-100 mb-2">Page Not Found</h2>
      <p className="text-slate-400 max-w-md mb-8">
        The requested resource or endpoint could not be located in the Employee Management System.
      </p>
      <Link to="/dashboard">
        <Button variant="primary" icon={Home}>
          Back to Dashboard
        </Button>
      </Link>
    </div>
  );
};
