

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useMemo } from 'react';
import { RefreshCw, Code, ExternalLink, ArrowLeft, Monitor } from 'lucide-react';

interface CanvasViewProps {
  code: string;
  onClose: () => void;
}

const CanvasView: React.FC<CanvasViewProps> = ({ code, onClose }) => {
  const [key, setKey] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Trigger entry animation
    setIsLoaded(true);
  }, []);

  // Inject Error Handling and Default Styling into the generated code
  // This prevents "infinite loading" (blank screens) when scripts fail silently.
  const patchedCode = useMemo(() => {
    if (!code) return '';
    
    // Safety script to catch errors and display them in the iframe
    const safetyScript = `
      <script>
        window.onerror = function(msg, url, line, col, error) {
          document.body.innerHTML = '<div style="font-family:sans-serif; padding:20px; background:#fff0f0; border-left:4px solid #ff0000; color:#c00;">' +
            '<h3 style="margin-top:0">Runtime Error</h3>' +
            '<p>' + msg + '</p>' +
            '<small>Line: ' + line + '</small>' +
            '</div>' + document.body.innerHTML;
          return false; 
        };
        // Force full height if not set
        if (!document.body.style.height) {
           document.documentElement.style.height = '100%';
           document.body.style.height = '100%';
           document.body.style.margin = '0';
        }
      </script>
    `;

    // Try to inject before closing body, otherwise append
    if (code.includes('</body>')) {
      return code.replace('</body>', safetyScript + '</body>');
    }
    return code + safetyScript;
  }, [code]);

  const handleReload = () => {
    setKey(prev => prev + 1);
  };

  const handleOpenInNewTab = () => {
    const blob = new Blob([patchedCode], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  return (
    <div 
      className={`fixed inset-0 z-50 flex flex-col transition-opacity duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'} overflow-hidden bg-black/80 backdrop-blur-xl`}
    >
      
      {/* --- Background Layer (Static/Animated via CSS, no mouse tracking) --- */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
         <div 
            className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[#79B8FF]/10 rounded-full blur-[100px] animate-float"
         />
         <div 
            className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[#9D4EDD]/10 rounded-full blur-[100px] animate-float"
            style={{ animationDelay: '2s' }}
         />
      </div>

      {/* --- Header / Navigation --- */}
      <div className="relative z-10 h-16 flex items-center justify-between px-6 border-b border-white/5 bg-black/40 backdrop-blur-md shadow-sm">
        <button 
          onClick={onClose}
          className="group flex items-center gap-2 text-[#888] hover:text-white transition-colors"
        >
          <div className="p-2 rounded-full bg-white/5 group-hover:bg-white/10 group-hover:scale-110 transition-all duration-300">
            <ArrowLeft size={18} />
          </div>
          <span className="text-sm font-medium tracking-wide">Back to Chat</span>
        </button>

        <div className="flex items-center gap-3">
           <div className="hidden md:flex px-4 py-1.5 rounded-full bg-[#79B8FF]/10 border border-[#79B8FF]/20 text-[#79B8FF] text-xs font-mono items-center gap-2 shadow-[0_0_15px_rgba(121,184,255,0.1)]">
             <Code size={12} />
             <span>GENERATED_VIEW.html</span>
           </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={handleReload}
            className="group relative p-2 text-[#888] hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all hover:scale-105 duration-300 border border-transparent hover:border-white/10"
            title="Reload"
          >
            <RefreshCw size={18} className="group-hover:rotate-180 transition-transform duration-500" />
          </button>
          
          <button 
            onClick={handleOpenInNewTab}
            className="group relative px-4 py-2 bg-[#79B8FF] hover:bg-[#91caff] text-black font-semibold rounded-xl flex items-center gap-2 transition-all hover:shadow-[0_0_20px_rgba(121,184,255,0.4)] hover:-translate-y-0.5 active:translate-y-0"
          >
            <ExternalLink size={16} />
            <span className="text-sm">Open in Browser</span>
          </button>
        </div>
      </div>

      {/* --- Main Stage --- */}
      <div className="flex-grow relative flex items-center justify-center p-4 md:p-8 overflow-hidden z-10">
        
        {/* The Window (No Tilt) */}
        <div 
           className={`
             relative w-full h-full max-w-[1400px] flex flex-col 
             bg-[#121212] rounded-2xl overflow-hidden border border-white/10 
             shadow-[0_30px_70px_-20px_rgba(0,0,0,0.9)]
             transform transition-all duration-700 cubic-bezier(0.16, 1, 0.3, 1)
             ${isLoaded ? 'opacity-100 scale-100' : 'opacity-0 translate-y-12 scale-95'}
           `}
        >
          {/* Window Title Bar */}
          <div className="h-10 bg-[#1a1a1a] border-b border-white/5 flex items-center px-4 gap-4 select-none z-20">
             <div className="flex gap-2 group">
                <div className="w-3 h-3 rounded-full bg-[#FF5F56] group-hover:bg-[#ff7b73] transition-colors shadow-inner" />
                <div className="w-3 h-3 rounded-full bg-[#FFBD2E] group-hover:bg-[#ffcf5e] transition-colors shadow-inner" />
                <div className="w-3 h-3 rounded-full bg-[#27C93F] group-hover:bg-[#4cd964] transition-colors shadow-inner" />
             </div>
             <div className="flex-grow flex justify-center">
               <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-[#000]/30 border border-white/5 text-[10px] text-[#666] font-mono group hover:border-[#79B8FF]/20 transition-colors">
                  <Monitor size={10} />
                  <span>localhost:3000/preview</span>
               </div>
             </div>
             <div className="w-10" />
          </div>

          {/* Iframe Area */}
          <div className="flex-grow bg-white relative">
             <iframe
                key={key}
                srcDoc={patchedCode}
                title="Canvas Preview"
                className="w-full h-full border-0"
                sandbox="allow-scripts allow-forms allow-popups allow-modals allow-same-origin"
            />
          </div>
          
        </div>

      </div>
    </div>
  );
};

export default CanvasView;
