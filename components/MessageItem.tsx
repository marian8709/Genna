
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { marked } from 'marked';
import hljs from 'highlight.js';
import { ChatMessage, MessageSender } from '../types';
import { Sparkles, User, LayoutTemplate } from 'lucide-react';

marked.setOptions({
  gfm: true,
  breaks: true,
  highlight: function(code, lang) {
    const language = hljs.getLanguage(lang) ? lang : 'plaintext';
    return hljs.highlight(code, { language }).value;
  },
  langPrefix: 'hljs language-', 
} as any);

interface MessageItemProps {
  message: ChatMessage;
  onOpenCanvas: (code: string) => void;
}

const MessageItem: React.FC<MessageItemProps> = ({ message, onOpenCanvas }) => {
  const isUser = message.sender === MessageSender.USER;
  const isSystem = message.sender === MessageSender.SYSTEM;

  if (isSystem) {
    return (
      <div className="flex justify-center my-6 animate-fade-in-up">
        <div className="text-[11px] uppercase tracking-wider text-[#666] bg-[#151515] border border-white/5 px-4 py-2 rounded-full text-center max-w-[90%]">
          {message.text}
        </div>
      </div>
    );
  }

  // Detect renderable code (HTML/XML)
  const extractRenderableCode = (text: string): string | null => {
    const htmlMatch = text.match(/```html\s*([\s\S]*?)```/);
    if (htmlMatch) return htmlMatch[1];
    
    // Also check for pure SVG if tagged as xml
    const xmlMatch = text.match(/```xml\s*([\s\S]*?)```/);
    if (xmlMatch && xmlMatch[1].includes('<svg')) return xmlMatch[1];
    
    return null;
  };

  const renderableCode = !isUser ? extractRenderableCode(message.text) : null;
  const rawMarkup = marked.parse(message.text || "") as string;

  return (
    <div className={`flex gap-4 mb-8 animate-fade-in-up ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`relative w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg ${
          isUser 
            ? 'bg-white text-black' 
            : 'bg-gradient-to-br from-[#1E1E1E] to-[#000] border border-white/10 text-[#79B8FF]'
        }`}>
        {/* Processing Indicator Ring */}
        {!isUser && message.isLoading && (
          <div className="absolute inset-0 rounded-full border border-[#79B8FF] animate-ping opacity-20" />
        )}
        
        {isUser ? <User size={16} /> : <Sparkles size={16} />}
      </div>

      {/* Bubble */}
      <div className={`flex flex-col max-w-[85%] md:max-w-[80%] min-w-0 ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`w-full px-5 py-3.5 shadow-sm text-[15px] leading-relaxed transition-all duration-300 overflow-hidden ${
          isUser 
            ? 'bg-[#262626] text-white rounded-2xl rounded-tr-sm' 
            : 'bg-transparent text-[#E2E2E2] rounded-none px-0 py-0' 
        }`}>
          {message.isLoading ? (
             <div className="flex items-center gap-3 py-1">
               <span className="text-sm text-[#888] font-medium animate-pulse">Thinking...</span>
               <div className="flex space-x-1.5">
                <div className="w-1.5 h-1.5 bg-[#79B8FF] rounded-full animate-bounce [animation-delay:-0.3s]" />
                <div className="w-1.5 h-1.5 bg-[#79B8FF] rounded-full animate-bounce [animation-delay:-0.15s]" />
                <div className="w-1.5 h-1.5 bg-[#79B8FF] rounded-full animate-bounce" />
               </div>
            </div>
          ) : (
             isUser ? (
               <div className="whitespace-pre-wrap break-words">{message.text}</div>
             ) : (
               <>
                 <div className="prose prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: rawMarkup }} />
                 
                 {/* Visualisation Button */}
                 {renderableCode && (
                   <div className="mt-4">
                     <button
                       onClick={() => onOpenCanvas(renderableCode)}
                       className="flex items-center gap-2 bg-[#1a1a1a] border border-[#79B8FF]/30 hover:bg-[#79B8FF]/10 text-[#79B8FF] px-4 py-2.5 rounded-xl transition-all shadow-lg hover:shadow-[#79B8FF]/10 group"
                     >
                        <LayoutTemplate size={18} />
                        <span className="font-medium text-sm">Open Canvas Visualisation</span>
                        <span className="text-[10px] text-[#555] ml-1 bg-[#111] px-1.5 py-0.5 rounded border border-white/5 group-hover:border-[#79B8FF]/20">Interactive</span>
                     </button>
                   </div>
                 )}
               </>
             )
          )}
        </div>

        {/* Source Badges */}
        {!isUser && message.urlContext && message.urlContext.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2 animate-fade-in-up w-full">
            {message.urlContext.map((meta, i) => (
              <a 
                key={i} 
                href={meta.retrievedUrl} 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center gap-1.5 bg-[#151515] border border-white/10 hover:border-[#79B8FF]/50 px-3 py-1.5 rounded-lg text-[11px] text-[#888] hover:text-[#79B8FF] transition-colors max-w-full"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-[#79B8FF] flex-shrink-0" />
                <span className="truncate">{meta.retrievedUrl}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageItem;
