
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect } from 'react';
import { ChatMessage, MessageSender, KnowledgeGroup, UploadedFile, IntegrationId } from './types';
import { generateContentWithContext, getInitialSuggestions } from './services/geminiService';
import KnowledgeBaseManager from './components/KnowledgeBaseManager';
import ChatInterface from './components/ChatInterface';
import CanvasView from './components/CanvasView';
import BackgroundEffect from './components/BackgroundEffect';
import AuthLogin from './components/AuthLogin';
import { supabase } from './services/supabaseClient';
import { Session } from '@supabase/supabase-js';

const GEMINI_DOCS_URLS = [
  "https://ai.google.dev/gemini-api/docs",
  "https://ai.google.dev/gemini-api/docs/models",
];

const INITIAL_GROUPS: KnowledgeGroup[] = [
  { 
    id: 'general', 
    name: 'Proiect General', 
    urls: [], 
    videoUrls: [],
    files: [],
    activeIntegrations: []
  },
  { 
    id: 'accounting', 
    name: 'Proiect de Contabilitate', 
    urls: [], 
    videoUrls: [],
    files: [],
    activeIntegrations: []
  },
  { 
    id: 'legal', 
    name: 'Proiect Legal', 
    urls: [], 
    videoUrls: [],
    files: [],
    activeIntegrations: []
  },
  { 
    id: 'gemini-overview', 
    name: 'Gemini Documentation', 
    urls: GEMINI_DOCS_URLS, 
    videoUrls: [],
    files: [],
    activeIntegrations: []
  },
];

const App: React.FC = () => {
  // Auth State
  const [session, setSession] = useState<Session | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const [knowledgeGroups, setKnowledgeGroups] = useState<KnowledgeGroup[]>(INITIAL_GROUPS);
  const [activeGroupId, setActiveGroupId] = useState<string>(INITIAL_GROUPS[0].id);
  
  // Sidebar States
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile toggle
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true); // Desktop toggle
  
  // Canvas State
  const [isCanvasOpen, setIsCanvasOpen] = useState(false);
  const [canvasCode, setCanvasCode] = useState<string>('');
  
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingSuggestions, setIsFetchingSuggestions] = useState(false);
  const [initialQuerySuggestions, setInitialQuerySuggestions] = useState<string[]>([]);

  const activeGroup = knowledgeGroups.find(g => g.id === activeGroupId) || knowledgeGroups[0];

  // Auth Effect
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setIsAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (activeGroup.urls.length > 0 && chatMessages.length === 0) {
        setIsFetchingSuggestions(true);
        try {
          const result = await getInitialSuggestions(activeGroup.urls);
          const parsed = JSON.parse(result.text);
          if (parsed.suggestions) {
            setInitialQuerySuggestions(parsed.suggestions);
          }
        } catch (e) {
          console.error("Failed to fetch suggestions", e);
        } finally {
          setIsFetchingSuggestions(false);
        }
      } else {
        setInitialQuerySuggestions([]);
      }
    };
    fetchSuggestions();
  }, [activeGroup.id, activeGroup.urls, chatMessages.length]);

  const handleSendMessage = async (query: string) => {
    const newUserMsg: ChatMessage = {
      id: Date.now().toString(),
      text: query,
      sender: MessageSender.USER,
      timestamp: new Date(),
    };

    setChatMessages(prev => [...prev, newUserMsg]);
    setIsLoading(true);

    try {
      const response = await generateContentWithContext(
        query, 
        activeGroup.urls, 
        activeGroup.files,
        activeGroup.videoUrls,
        activeGroup.activeIntegrations
      );
      
      const newModelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: response.text,
        sender: MessageSender.MODEL,
        timestamp: new Date(),
        urlContext: response.urlContextMetadata
      };

      setChatMessages(prev => [...prev, newModelMsg]);
    } catch (error: any) {
      setChatMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        text: `Error: ${error.message}`,
        sender: MessageSender.SYSTEM,
        timestamp: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateGroup = (updatedGroup: KnowledgeGroup) => {
    setKnowledgeGroups(prev => prev.map(g => g.id === updatedGroup.id ? updatedGroup : g));
  };

  const handleAddUrl = (url: string) => {
    handleUpdateGroup({ ...activeGroup, urls: [...activeGroup.urls, url] });
  };

  const handleRemoveUrl = (url: string) => {
    handleUpdateGroup({ ...activeGroup, urls: activeGroup.urls.filter(u => u !== url) });
  };
  
  const handleAddVideoUrl = (url: string) => {
    handleUpdateGroup({ ...activeGroup, videoUrls: [...activeGroup.videoUrls, url] });
  };

  const handleRemoveVideoUrl = (url: string) => {
    handleUpdateGroup({ ...activeGroup, videoUrls: activeGroup.videoUrls.filter(u => u !== url) });
  };

  const handleAddFile = async (file: File) => {
    return new Promise<void>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        const newFile: UploadedFile = {
          id: Date.now().toString(),
          name: file.name,
          type: file.type,
          size: file.size,
          data: base64String
        };
        handleUpdateGroup({ ...activeGroup, files: [...activeGroup.files, newFile] });
        resolve();
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveFile = (fileId: string) => {
    handleUpdateGroup({ ...activeGroup, files: activeGroup.files.filter(f => f.id !== fileId) });
  };

  const handleToggleIntegration = (integrationId: IntegrationId) => {
    const currentIntegrations = activeGroup.activeIntegrations || [];
    const currentIndex = currentIntegrations.indexOf(integrationId);
    let newIntegrations = [...currentIntegrations];
    
    if (currentIndex === -1) {
      newIntegrations.push(integrationId);
    } else {
      newIntegrations.splice(currentIndex, 1);
    }
    
    handleUpdateGroup({ ...activeGroup, activeIntegrations: newIntegrations });
  };

  const handleAddGroup = (name: string) => {
    const newGroup: KnowledgeGroup = {
      id: Date.now().toString(),
      name,
      urls: [],
      videoUrls: [],
      files: [],
      activeIntegrations: []
    };
    setKnowledgeGroups([...knowledgeGroups, newGroup]);
    setActiveGroupId(newGroup.id);
  };

  const handleRemoveGroup = (id: string) => {
    if (knowledgeGroups.length <= 1) {
      alert("You must have at least one project.");
      return;
    }
    const newGroups = knowledgeGroups.filter(g => g.id !== id);
    setKnowledgeGroups(newGroups);
    if (activeGroupId === id) {
      setActiveGroupId(newGroups[0].id);
    }
  };

  const handleOpenCanvas = (code: string) => {
    setCanvasCode(code);
    setIsCanvasOpen(true);
  };

  const handleGenerateMindmap = () => {
    handleSendMessage(`Based on the documents, URLs, and videos in the "${activeGroup.name}" knowledge base, generate a comprehensive interactive MINDMAP code using D3.js or Mermaid.js. The mindmap should visualize the core concepts and their relationships.`);
  };

  const handleGenerateVisualization = () => {
    handleSendMessage(`Analyze the quantitative data available in the "${activeGroup.name}" knowledge base. Generate a self-contained HTML DATA VISUALIZATION (e.g., Bar Chart, Line Chart, Pie Chart) using Chart.js or D3.js to represent the most significant insights found.`);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  // Render Login if not authenticated
  if (isAuthLoading) {
     return <div className="h-screen bg-[#050505] flex items-center justify-center text-[#79B8FF]">Loading...</div>;
  }

  if (!session) {
    return <AuthLogin />;
  }

  return (
    <div className="flex h-screen overflow-hidden relative font-sans text-gray-100">
      
      {/* Global Interactive Background */}
      <BackgroundEffect />

      {/* Full Screen Canvas Overlay */}
      {isCanvasOpen && (
        <CanvasView code={canvasCode} onClose={() => setIsCanvasOpen(false)} />
      )}

      {/* Sidebar - Retractable */}
      <aside 
        className={`
          fixed inset-y-0 left-0 z-40 border-r border-white/5 
          transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)]
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
          md:relative md:translate-x-0 
          ${isDesktopSidebarOpen ? 'md:w-[320px]' : 'md:w-0'} 
          ${!isDesktopSidebarOpen && 'md:border-r-0'}
        `}
      >
        <div className={`h-full w-[320px] bg-[#0a0a0a]/95 backdrop-blur-xl ${!isDesktopSidebarOpen && 'md:opacity-0 pointer-events-none'} transition-opacity duration-200`}>
           <KnowledgeBaseManager 
             urls={activeGroup.urls}
             videoUrls={activeGroup.videoUrls}
             files={activeGroup.files}
             activeIntegrations={activeGroup.activeIntegrations}
             onAddUrl={handleAddUrl}
             onRemoveUrl={handleRemoveUrl}
             onAddVideoUrl={handleAddVideoUrl}
             onRemoveVideoUrl={handleRemoveVideoUrl}
             onAddFile={handleAddFile}
             onRemoveFile={handleRemoveFile}
             onToggleIntegration={handleToggleIntegration}
             knowledgeGroups={knowledgeGroups}
             activeGroupId={activeGroupId}
             onSetGroupId={setActiveGroupId}
             onAddGroup={handleAddGroup}
             onRemoveGroup={handleRemoveGroup}
             onGenerateMindmap={handleGenerateMindmap}
             onGenerateVisualization={handleGenerateVisualization}
             onCloseSidebar={() => {
                setIsSidebarOpen(false);
                setIsDesktopSidebarOpen(false);
             }}
             user={session.user}
             onSignOut={handleSignOut}
           />
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col h-full relative min-w-0 z-10 bg-transparent">
         <ChatInterface 
            messages={chatMessages}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            placeholderText={`Ask Genna about "${activeGroup.name}"...`}
            initialQuerySuggestions={initialQuerySuggestions}
            onSuggestedQueryClick={handleSendMessage}
            isFetchingSuggestions={isFetchingSuggestions}
            onToggleSidebar={() => {
               setIsSidebarOpen(true);
               setIsDesktopSidebarOpen(true);
            }}
            onOpenCanvas={handleOpenCanvas}
            isDesktopSidebarOpen={isDesktopSidebarOpen}
         />
      </main>

       {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
