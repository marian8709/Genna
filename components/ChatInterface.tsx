

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, MessageSender } from '../types'; 
import MessageItem from './MessageItem';
import { Menu, Sparkles, ArrowUp, PanelLeftOpen } from 'lucide-react';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (query: string) => void;
  isLoading: boolean;
  placeholderText?: string;
  initialQuerySuggestions?: string[];
  onSuggestedQueryClick?: (query: string) => void;
  isFetchingSuggestions?: boolean;
  onToggleSidebar?: () => void;
  onOpenCanvas: (code: string) => void;
  isDesktopSidebarOpen?: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  messages, 
  onSendMessage, 
  isLoading, 
  placeholderText,
  initialQuerySuggestions,
  onSuggestedQueryClick,
  isFetchingSuggestions,
  onToggleSidebar,
  onOpenCanvas,
  isDesktopSidebarOpen = true
}) => {
  const [userQuery, setUserQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  };

  useEffect(() => {
    // Small delay to ensure DOM updates and animations have started before scrolling
    const timeoutId = setTimeout(scrollToBottom, 100);
    return () => clearTimeout(timeoutId);
  }, [messages, isFetchingSuggestions, initialQuerySuggestions]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [userQuery]);

  const handleSend = () => {
    if (userQuery.trim() && !isLoading) {
      onSendMessage(userQuery.trim());
      setUserQuery('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.focus();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const showSuggestions = initialQuerySuggestions && initialQuerySuggestions.length > 0 && messages.filter(m => m.sender !== MessageSender.SYSTEM).length <= 1;

  // Custom Logo Component - "G" Shape from Dots
  const GennaLogo = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* 
        Grid Layout (3x3 dots approx):
        [X] [X] [ ]  <- Top Row (Left, Mid)
        [X] [ ] [X]  <- Mid Row (Left, Right/Hook)
        [X] [X] [X]  <- Bot Row (Left, Mid, Right)
      */}

      {/* Top Row */}
      <rect x="4" y="4" width="5" height="5" rx="1.5" fill="#FF9500" />   {/* Top Left */}
      <rect x="10" y="4" width="5" height="5" rx="1.5" fill="#FF9500" />  {/* Top Mid */}
      
      {/* Middle Row */}
      <rect x="4" y="10" width="5" height="5" rx="1.5" fill="#FFCC00" />  {/* Mid Left */}
      <rect x="16" y="10" width="5" height="5" rx="1.5" fill="#007AFF" /> {/* Mid Right (The Hook) */}

      {/* Bottom Row */}
      <rect x="4" y="16" width="5" height="5" rx="1.5" fill="#FF3B30" />  {/* Bot Left */}
      <rect x="10" y="16" width="5" height="5" rx="1.5" fill="#4CD964" /> {/* Bot Mid */}
      <rect x="16" y="16" width="5" height="5" rx="1.5" fill="#007AFF" /> {/* Bot Right */}
    </svg>
  );

  return (
    <div className="flex flex-col h-full relative">
      
      {/* Top Bar - Minimalist Glass */}
      <div className="h-16 flex items-center justify-between px-4 md:px-6 sticky top-0 z-10 bg-[#050505]/30 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-3">
           {/* Mobile Hamburger */}
           {onToggleSidebar && (
            <button 
              onClick={onToggleSidebar}
              className="p-2 text-[#888] hover:text-white rounded-lg hover:bg-white/10 md:hidden transition-all"
            >
              <Menu size={20} />
            </button>
          )}

          {/* Desktop Expand Sidebar */}
          {onToggleSidebar && !isDesktopSidebarOpen && (
             <button 
               onClick={onToggleSidebar}
               className="hidden md:flex p-2 text-[#666] hover:text-white rounded-lg hover:bg-white/10 transition-all"
               title="Expand Sidebar"
             >
               <PanelLeftOpen size={20} />
             </button>
          )}

          <div className="flex items-center gap-2.5">
            {/* LOGO */}
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center">
                 <GennaLogo className="w-full h-full" />
            </div>
            <h1 className="text-lg font-bold text-white tracking-tight">
              Genna
            </h1>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-grow overflow-y-auto px-4 md:px-0 scroll-smooth custom-scrollbar pb-32">
        <div className="max-w-3xl mx-auto py-8">
          {messages.length <= 1 && (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4 animate-fade-in-up">
               <div className="w-20 h-20 bg-gradient-to-br from-[#1E1E1E] to-[#121212] rounded-3xl flex items-center justify-center mb-6 shadow-2xl border border-white/5 relative group">
                 <div className="absolute inset-0 bg-[#79B8FF]/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                 <GennaLogo className="w-12 h-12 relative z-10" />
               </div>
               <h3 className="text-3xl font-bold text-white mb-3 tracking-tight">I am Genna.</h3>
               <p className="text-[#888] max-w-md text-lg leading-relaxed">{placeholderText}</p>
            </div>
          )}

          {messages.map((msg) => (
            <MessageItem 
                key={msg.id} 
                message={msg} 
                onOpenCanvas={onOpenCanvas}
            />
          ))}
          
          {isFetchingSuggestions && messages.length <= 1 && (
             <div className="flex justify-center mt-4">
               <span className="text-xs text-[#555] animate-pulse">Reading content...</span>
             </div>
          )}

          {/* Suggestions Cards */}
          {showSuggestions && onSuggestedQueryClick && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-8 px-4 animate-fade-in-up">
              {initialQuerySuggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => onSuggestedQueryClick(suggestion)}
                  className="text-left p-4 rounded-xl bg-[#1E1E1E]/50 border border-white/5 hover:border-[#79B8FF]/30 hover:bg-[#1E1E1E] transition-all group backdrop-blur-sm"
                >
                  <p className="text-sm text-[#ccc] group-hover:text-white transition-colors">{suggestion}</p>
                </button>
              ))}
            </div>
          )}
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </div>

      {/* Floating Input Area */}
      <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 bg-gradient-to-t from-[#050505] via-[#050505]/80 to-transparent z-20">
        <div className="max-w-3xl mx-auto relative group">
            <div className="absolute inset-0 bg-[#79B8FF]/5 rounded-3xl blur-xl group-hover:bg-[#79B8FF]/10 transition-all duration-500" />
            <div className="relative bg-[#1a1a1a]/90 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex items-end">
                <textarea
                    ref={textareaRef}
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={isLoading ? "Genna is thinking..." : "Ask Genna anything..."}
                    className="w-full bg-transparent text-[#E2E2E2] placeholder-[#555] text-[15px] p-4 pl-5 rounded-3xl resize-none max-h-[200px] outline-none leading-relaxed"
                    rows={1}
                    disabled={isLoading}
                />
                <div className="p-2 pb-2.5 pr-2.5">
                    <button
                        onClick={handleSend}
                        disabled={isLoading || !userQuery.trim()}
                        className={`p-2 rounded-full transition-all duration-300 flex items-center justify-center ${
                        userQuery.trim() 
                            ? 'bg-white text-black hover:scale-105 shadow-lg shadow-white/10' 
                            : 'bg-[#333] text-[#666] cursor-not-allowed'
                        }`}
                    >
                        {isLoading ? (
                            <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <ArrowUp size={20} strokeWidth={2.5} />
                        )}
                    </button>
                </div>
            </div>
            <p className="text-center text-[10px] text-[#444] mt-3">
                Genna (Gemini 2.5 Flash) can read files & generate visualizations.
            </p>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
