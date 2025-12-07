
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

const AuthLogin: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin, // Redirects back to your app
      },
    });

    if (error) {
      console.error('Error logging in:', error.message);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#050505] flex items-center justify-center relative overflow-hidden font-sans text-gray-100">
      
      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
         <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#79B8FF]/10 rounded-full blur-[120px] animate-float" />
         <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#9D4EDD]/10 rounded-full blur-[120px] animate-float" style={{ animationDelay: '2s' }} />
         <div 
            className="absolute inset-0 opacity-[0.05]"
            style={{ 
                backgroundImage: `linear-gradient(to right, #444 1px, transparent 1px), linear-gradient(to bottom, #444 1px, transparent 1px)`,
                backgroundSize: '40px 40px',
            }}
        />
      </div>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md p-8 bg-[#121212]/80 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl animate-zoom-in">
        
        <div className="flex flex-col items-center text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-[#1E1E1E] to-[#000] border border-white/10 rounded-2xl flex items-center justify-center mb-6 shadow-lg group">
                 {/* Genna Logo G Shape */}
                 <div className="grid grid-cols-2 gap-1.5 transform group-hover:scale-110 transition-transform duration-500">
                    <div className="w-2.5 h-2.5 rounded-full bg-orange-500"/>
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500"/>
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500"/>
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-500"/>
                 </div>
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight mb-2">Welcome to Genna</h1>
            <p className="text-[#888] text-sm leading-relaxed">
              Your AI-powered knowledge assistant. <br/> Sign in to access your projects and visualizations.
            </p>
        </div>

        <div className="space-y-4">
            <button
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-3 bg-white text-black font-semibold py-3.5 px-6 rounded-xl hover:bg-gray-100 transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-white/5 disabled:opacity-70 disabled:cursor-not-allowed group"
            >
                {isLoading ? (
                    <div className="w-5 h-5 border-2 border-gray-400 border-t-black rounded-full animate-spin" />
                ) : (
                    <>
                        {/* Google G Logo SVG */}
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                        </svg>
                        <span>Continue with Google</span>
                        <ArrowRight size={16} className="text-gray-400 group-hover:text-black transition-colors ml-1" />
                    </>
                )}
            </button>

            <div className="relative py-4">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
                <div className="relative flex justify-center text-[10px] uppercase"><span className="bg-[#121212] px-2 text-[#444]">Secure Authentication by Supabase</span></div>
            </div>

             <div className="flex items-center justify-center gap-2 text-[11px] text-[#555]">
                <ShieldCheck size={12} />
                <span>Encrypted & Private</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLogin;
