import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Home } from 'lucide-react';
import { Button } from '@/components/common/Button';

export const ForbiddenPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
      <div className="p-6 bg-red-500/10 border border-red-500/20 text-red-400 rounded-3xl mb-6 shadow-2xl">
        <ShieldAlert className="w-16 h-16" />
      </div>
      <h1 className="text-7xl font-extrabold bg-gradient-to-r from-red-500 to-rose-400 bg-clip-text text-transparent mb-2">
        403
      </h1>
      <h2 className="text-2xl font-bold text-slate-100 mb-2">Access Forbidden</h2>
      <p className="text-slate-400 max-w-md mb-8">
        You do not possess the required RBAC permissions (Admin / HR) to access this system module.
      </p>
      <Link to="/dashboard">
        <Button variant="primary" icon={Home}>
          Return to Dashboard
        </Button>
      </Link>
    </div>
  );
};
