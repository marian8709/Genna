
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useRef } from 'react';
import { Plus, Trash2, ChevronDown, X, Link as LinkIcon, Upload, File as FileIcon, Youtube, Video, Network, BarChart, PanelLeftClose, Blocks, Mail, Calendar, MessageSquare, Github, Check, Database, LogOut, User } from 'lucide-react';
import { KnowledgeGroup, UploadedFile, IntegrationId } from '../types';
import IntegrationAuthModal from './IntegrationAuthModal';

interface SimpleUser {
    email?: string;
    user_metadata?: {
        full_name?: string;
        avatar_url?: string;
    }
}

interface KnowledgeBaseManagerProps {
  urls: string[];
  videoUrls: string[];
  files: UploadedFile[];
  activeIntegrations: IntegrationId[];
  onAddUrl: (url: string) => void;
  onRemoveUrl: (url: string) => void;
  onAddVideoUrl: (url: string) => void;
  onRemoveVideoUrl: (url: string) => void;
  onAddFile: (file: File) => Promise<void>;
  onRemoveFile: (fileId: string) => void;
  onToggleIntegration: (id: IntegrationId) => void;
  maxItems?: number;
  knowledgeGroups: KnowledgeGroup[];
  activeGroupId: string;
  onSetGroupId: (id: string) => void;
  onAddGroup: (name: string) => void;
  onRemoveGroup: (id: string) => void;
  onGenerateMindmap: () => void;
  onGenerateVisualization: () => void;
  onCloseSidebar?: () => void;
  user?: SimpleUser;
  onSignOut?: () => void;
}

const KnowledgeBaseManager: React.FC<KnowledgeBaseManagerProps> = ({ 
  urls, 
  videoUrls,
  files,
  activeIntegrations,
  onAddUrl, 
  onRemoveUrl,
  onAddVideoUrl,
  onRemoveVideoUrl,
  onAddFile,
  onRemoveFile,
  onToggleIntegration,
  maxItems = 20,
  knowledgeGroups,
  activeGroupId,
  onSetGroupId,
  onAddGroup,
  onRemoveGroup,
  onGenerateMindmap,
  onGenerateVisualization,
  onCloseSidebar,
  user,
  onSignOut
}) => {
  const [activeTab, setActiveTab] = useState<'files' | 'urls' | 'videos' | 'integrations'>('files');
  const [currentUrlInput, setCurrentUrlInput] = useState('');
  const [currentVideoInput, setCurrentVideoInput] = useState('');
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoFileInputRef = useRef<HTMLInputElement>(null);

  // Auth Modal State
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingIntegration, setPendingIntegration] = useState<{id: IntegrationId, name: string, icon: any, color: string} | null>(null);


  const isValidUrl = (urlString: string): boolean => {
    try {
      new URL(urlString);
      return true;
    } catch (e) {
      return false;
    }
  };

  const handleAddUrl = () => {
    if (!currentUrlInput.trim()) {
      setError('URL cannot be empty.');
      return;
    }
    if (!isValidUrl(currentUrlInput)) {
      setError('Invalid URL format (include http:// or https://)');
      return;
    }
    if (urls.length >= maxItems) {
      setError(`Max ${maxItems} URLs limit reached.`);
      return;
    }
    if (urls.includes(currentUrlInput)) {
      setError('URL already exists in this group.');
      return;
    }
    onAddUrl(currentUrlInput);
    setCurrentUrlInput('');
    setError(null);
  };

  const handleAddVideoUrl = () => {
    if (!currentVideoInput.trim()) return;
     if (!isValidUrl(currentVideoInput)) {
      setError('Invalid URL.');
      return;
    }
    onAddVideoUrl(currentVideoInput);
    setCurrentVideoInput('');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (files.length >= 10) { 
      setError('Max 10 files allowed per project.');
      return;
    }
    
    // 10MB Limit
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File size must be under 10MB.');
      return;
    }

    setIsUploading(true);
    setError(null);
    try {
      await onAddFile(selectedFile);
    } catch (err: any) {
      setError(err.message || 'Failed to upload file');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (videoFileInputRef.current) videoFileInputRef.current.value = '';
    }
  };

  const handleCreateGroup = () => {
    if (!newGroupName.trim()) return;
    onAddGroup(newGroupName);
    setNewGroupName('');
    setIsCreatingGroup(false);
  };

  const handleIntegrationClick = (integration: {id: IntegrationId, name: string, icon: any, color: string}) => {
      const isActive = activeIntegrations?.includes(integration.id);
      
      if (isActive) {
          // If already active, just disconnect
          onToggleIntegration(integration.id);
      } else {
          // If not active, open auth modal
          setPendingIntegration(integration);
          setAuthModalOpen(true);
      }
  };

  const handleAuthConfirm = () => {
      if (pendingIntegration) {
          onToggleIntegration(pendingIntegration.id);
          setAuthModalOpen(false);
          setPendingIntegration(null);
      }
  };

  const AVAILABLE_INTEGRATIONS: { id: IntegrationId; name: string; icon: React.FC<any>; color: string; desc: string }[] = [
    { id: 'gmail', name: 'Gmail', icon: Mail, color: '#EA4335', desc: 'Read emails & drafts' },
    { id: 'calendar', name: 'Calendar', icon: Calendar, color: '#4285F4', desc: 'Events & schedule' },
    { id: 'slack', name: 'Slack', icon: MessageSquare, color: '#E01E5A', desc: 'Channel messages' },
    { id: 'github', name: 'GitHub', icon: Github, color: '#FFFFFF', desc: 'Repos & issues' },
    { id: 'notion', name: 'Notion', icon: Database, color: '#FFFFFF', desc: 'Pages & databases' },
  ];

  return (
    <div className="h-full flex flex-col bg-[#0a0a0a] relative">
      
      {/* Auth Modal */}
      <IntegrationAuthModal 
         isOpen={authModalOpen}
         onClose={() => setAuthModalOpen(false)}
         onConfirm={handleAuthConfirm}
         serviceId={pendingIntegration?.id || null}
         serviceName={pendingIntegration?.name || ''}
         serviceIcon={pendingIntegration?.icon}
         serviceColor={pendingIntegration?.color || '#fff'}
      />

      {/* Header */}
      <div className="p-5 pb-2 flex justify-between items-center">
        <div>
           <h2 className="text-sm font-bold text-white uppercase tracking-widest opacity-60">
             Knowledge Base
           </h2>
        </div>
        
        <div className="flex items-center gap-2">
            {/* Desktop Close */}
            {onCloseSidebar && (
                <button onClick={onCloseSidebar} className="hidden md:block text-[#666] hover:text-white transition-colors" title="Collapse Sidebar">
                   <PanelLeftClose size={18} />
                </button>
            )}
            
            {/* Mobile Close */}
            {onCloseSidebar && (
            <button onClick={onCloseSidebar} className="text-[#888] hover:text-white md:hidden">
                <X size={20} />
            </button>
            )}
        </div>
      </div>
      
      {/* Project Selector */}
      <div className="px-4 py-3 mb-2 border-b border-white/5">
        <label className="block text-xs font-medium text-[#666] mb-2">
          Current Project
        </label>
        
        {!isCreatingGroup ? (
            <div className="flex gap-2">
                <div className="relative flex-grow">
                <select
                    value={activeGroupId}
                    onChange={(e) => onSetGroupId(e.target.value)}
                    className="w-full appearance-none bg-[#1a1a1a] border border-white/10 text-white py-2 pl-3 pr-8 rounded-lg text-sm focus:outline-none focus:border-[#79B8FF] transition-all cursor-pointer hover:bg-[#222]"
                >
                    {knowledgeGroups.map(group => (
                    <option key={group.id} value={group.id}>{group.name}</option>
                    ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888] pointer-events-none" size={14} />
                </div>
                
                <button 
                onClick={() => setIsCreatingGroup(true)}
                title="New Project"
                className="bg-[#1a1a1a] border border-white/10 hover:bg-[#222] text-white p-2 rounded-lg transition-all hover:scale-105 active:scale-95 flex-shrink-0"
                >
                <Plus size={18} />
                </button>
                
                <button 
                onClick={() => {
                    if(confirm("Are you sure you want to delete this project?")) {
                        onRemoveGroup(activeGroupId);
                    }
                }}
                title="Delete Project"
                className="bg-[#1a1a1a] border border-white/10 hover:bg-red-900/20 hover:text-red-400 hover:border-red-900/50 text-[#666] p-2 rounded-lg transition-all hover:scale-105 active:scale-95 flex-shrink-0"
                >
                <Trash2 size={18} />
                </button>
            </div>
        ) : (
            <div className="flex flex-col gap-2 animate-fade-in-up">
                 <input
                    autoFocus
                    type="text"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder="Project Name..."
                    className="w-full bg-[#1a1a1a] border border-[#79B8FF] text-white text-sm rounded-lg px-3 py-2 outline-none"
                    onKeyDown={(e) => e.key === 'Enter' && handleCreateGroup()}
                  />
                  <div className="flex gap-2 justify-end">
                      <button onClick={() => setIsCreatingGroup(false)} className="text-xs text-[#888] hover:text-white px-2 py-1">Cancel</button>
                      <button onClick={handleCreateGroup} className="text-xs bg-[#79B8FF] text-black font-semibold px-3 py-1 rounded hover:opacity-90">Create</button>
                  </div>
            </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex px-4 gap-1 mb-4">
         <button 
           onClick={() => setActiveTab('files')}
           title="Documents"
           className={`flex-1 py-2 text-xs font-medium rounded-lg flex items-center justify-center gap-1.5 transition-all border ${
               activeTab === 'files' 
               ? 'bg-white/10 text-white border-white/10 shadow-sm' 
               : 'text-[#666] border-transparent hover:bg-white/5 hover:text-white'
            }`}
         >
           <FileIcon size={14} />
           <span className="hidden md:inline text-[10px] text-[#888] font-normal">{files.length}</span>
         </button>
         <button 
           onClick={() => setActiveTab('urls')}
           title="Web Links"
           className={`flex-1 py-2 text-xs font-medium rounded-lg flex items-center justify-center gap-1.5 transition-all border ${
               activeTab === 'urls' 
               ? 'bg-white/10 text-white border-white/10 shadow-sm' 
               : 'text-[#666] border-transparent hover:bg-white/5 hover:text-white'
            }`}
         >
           <LinkIcon size={14} />
           <span className="hidden md:inline text-[10px] text-[#888] font-normal">{urls.length}</span>
         </button>
         <button 
           onClick={() => setActiveTab('videos')}
           title="Videos"
           className={`flex-1 py-2 text-xs font-medium rounded-lg flex items-center justify-center gap-1.5 transition-all border ${
               activeTab === 'videos' 
               ? 'bg-white/10 text-white border-white/10 shadow-sm' 
               : 'text-[#666] border-transparent hover:bg-white/5 hover:text-white'
            }`}
         >
           <Youtube size={14} />
           <span className="hidden md:inline text-[10px] text-[#888] font-normal">{videoUrls.length}</span>
         </button>
         <button 
           onClick={() => setActiveTab('integrations')}
           title="Integrations"
           className={`flex-1 py-2 text-xs font-medium rounded-lg flex items-center justify-center gap-1.5 transition-all border ${
               activeTab === 'integrations' 
               ? 'bg-white/10 text-white border-white/10 shadow-sm' 
               : 'text-[#666] border-transparent hover:bg-white/5 hover:text-white'
            }`}
         >
           <Blocks size={14} />
           <span className="hidden md:inline text-[10px] text-[#888] font-normal">{activeIntegrations?.length || 0}</span>
         </button>
      </div>

      {/* Content Area */}
      <div className="flex-grow overflow-y-auto px-4 pb-4 custom-scrollbar">
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-200 text-xs p-3 rounded-lg mb-4 flex justify-between items-center">
            <span>{error}</span>
            <button onClick={() => setError(null)}><X size={12}/></button>
          </div>
        )}

        {activeTab === 'files' && (
          <div className="space-y-3">
             <div 
               onClick={() => fileInputRef.current?.click()}
               className="border border-dashed border-white/20 hover:border-[#79B8FF]/50 hover:bg-[#79B8FF]/5 rounded-xl p-6 text-center cursor-pointer transition-all duration-300 group hover:scale-[1.01]"
             >
               <input 
                 type="file" 
                 className="hidden" 
                 ref={fileInputRef} 
                 accept=".pdf,.txt,.md,.json,.html,.csv,.jpg,.png" 
                 onChange={handleFileUpload}
                 disabled={isUploading}
               />
               <div className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-3 text-white group-hover:scale-110 transition-transform">
                 {isUploading ? <div className="animate-spin w-5 h-5 border-2 border-white/50 border-t-transparent rounded-full" /> : <Upload size={18} />}
               </div>
               <p className="text-sm text-white font-medium">Upload File</p>
               <p className="text-[10px] text-[#666] mt-1">PDF, TXT, Images (Max 10MB)</p>
             </div>

             <div className="space-y-2 mt-4">
                {files.map(file => (
                  <div key={file.id} className="group flex items-center justify-between p-3 bg-[#1a1a1a] rounded-lg border border-white/5 hover:border-white/20 transition-all duration-200 hover:scale-[1.02] hover:bg-[#222] hover:shadow-lg">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-8 h-8 bg-[#252525] rounded flex items-center justify-center flex-shrink-0 text-[#ccc]">
                        <FileIcon size={14} />
                      </div>
                      <div className="min-w-0">
                         <p className="text-sm text-gray-200 truncate">{file.name}</p>
                         <p className="text-[10px] text-gray-500 uppercase">{file.type.split('/')[1] || 'FILE'} • {(file.size / 1024).toFixed(0)} KB</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => onRemoveFile(file.id)}
                      className="text-[#666] hover:text-red-400 p-2 rounded-md hover:bg-white/5 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
             </div>
          </div>
        )}

        {activeTab === 'urls' && (
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="url"
                value={currentUrlInput}
                onChange={(e) => setCurrentUrlInput(e.target.value)}
                placeholder="https://example.com"
                className="flex-grow bg-[#1a1a1a] border border-white/10 text-white text-sm rounded-lg px-3 py-2 focus:ring-1 focus:ring-[#79B8FF] outline-none placeholder-[#444]"
                onKeyPress={(e) => e.key === 'Enter' && handleAddUrl()}
              />
              <button 
                onClick={handleAddUrl}
                className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-all hover:scale-105 active:scale-95"
              >
                <Plus size={18} />
              </button>
            </div>

            <div className="space-y-2 mt-2">
               {urls.map(url => (
                 <div key={url} className="group flex items-center justify-between p-3 bg-[#1a1a1a] rounded-lg border border-white/5 hover:border-white/20 transition-all duration-200 hover:scale-[1.02] hover:bg-[#222] hover:shadow-lg">
                   <div className="flex items-center gap-3 overflow-hidden">
                     <div className="w-8 h-8 bg-[#252525] rounded flex items-center justify-center flex-shrink-0 text-[#79B8FF]">
                       <LinkIcon size={14} />
                     </div>
                     <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm text-[#79B8FF] hover:underline truncate block">
                       {url}
                     </a>
                   </div>
                   <button 
                      onClick={() => onRemoveUrl(url)}
                      className="text-[#666] hover:text-red-400 p-2 rounded-md hover:bg-white/5 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                 </div>
               ))}
            </div>
          </div>
        )}

        {activeTab === 'videos' && (
          <div className="space-y-3">
             {/* Upload Video File */}
             <div 
               onClick={() => videoFileInputRef.current?.click()}
               className="border border-dashed border-white/20 hover:border-[#FF5555]/50 hover:bg-[#FF5555]/5 rounded-xl p-4 text-center cursor-pointer transition-all duration-300 group hover:scale-[1.01] mb-4"
             >
               <input 
                 type="file" 
                 className="hidden" 
                 ref={videoFileInputRef} 
                 accept="video/*" 
                 onChange={handleFileUpload}
                 disabled={isUploading}
               />
               <div className="flex items-center justify-center gap-2 text-[#ccc]">
                   {isUploading ? <div className="animate-spin w-4 h-4 border-2 border-white/50 border-t-transparent rounded-full" /> : <Upload size={16} />}
                   <span className="text-xs font-medium group-hover:text-white">Upload Video File</span>
               </div>
             </div>

             {/* Youtube Input */}
            <div className="flex gap-2">
              <input
                type="url"
                value={currentVideoInput}
                onChange={(e) => setCurrentVideoInput(e.target.value)}
                placeholder="YouTube / Vimeo Link"
                className="flex-grow bg-[#1a1a1a] border border-white/10 text-white text-sm rounded-lg px-3 py-2 focus:ring-1 focus:ring-[#FF5555] outline-none placeholder-[#444]"
                onKeyPress={(e) => e.key === 'Enter' && handleAddVideoUrl()}
              />
              <button 
                onClick={handleAddVideoUrl}
                className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-all hover:scale-105 active:scale-95"
              >
                <Plus size={18} />
              </button>
            </div>

            <div className="space-y-2 mt-2">
               {videoUrls.map(url => (
                 <div key={url} className="group flex items-center justify-between p-3 bg-[#1a1a1a] rounded-lg border border-white/5 hover:border-white/20 transition-all duration-200 hover:scale-[1.02] hover:bg-[#222] hover:shadow-lg">
                   <div className="flex items-center gap-3 overflow-hidden">
                     <div className="w-8 h-8 bg-[#252525] rounded flex items-center justify-center flex-shrink-0 text-[#FF5555]">
                       <Video size={14} />
                     </div>
                     <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm text-[#FF5555] hover:underline truncate block">
                       {url}
                     </a>
                   </div>
                   <button 
                      onClick={() => onRemoveVideoUrl(url)}
                      className="text-[#666] hover:text-red-400 p-2 rounded-md hover:bg-white/5 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                 </div>
               ))}
            </div>
          </div>
        )}

        {activeTab === 'integrations' && (
          <div className="space-y-3">
             <div className="bg-[#1a1a1a] rounded-lg p-3 border border-white/5 mb-4">
                <p className="text-[10px] text-[#888] leading-relaxed">
                   Connect external accounts to give Genna context about your emails, calendar, and messages.
                </p>
             </div>
             
             {AVAILABLE_INTEGRATIONS.map(item => {
                const isActive = activeIntegrations?.includes(item.id);
                const ItemIcon = item.icon;
                
                return (
                   <div key={item.id} className="group flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl border border-white/5 hover:border-white/20 transition-all duration-200 hover:bg-[#222]">
                      <div className="flex items-center gap-3">
                         <div 
                           className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors"
                           style={{ backgroundColor: isActive ? `${item.color}20` : '#252525' }}
                         >
                            <ItemIcon size={16} color={isActive ? item.color : '#666'} />
                         </div>
                         <div className="min-w-0">
                            <p className={`text-sm font-medium ${isActive ? 'text-white' : 'text-[#888]'}`}>{item.name}</p>
                            <p className="text-[10px] text-[#555]">{item.desc}</p>
                         </div>
                      </div>
                      
                      <button 
                         onClick={() => handleIntegrationClick(item)}
                         className={`text-[10px] font-medium px-3 py-1.5 rounded-full border transition-all ${
                            isActive 
                            ? 'bg-green-500/10 text-green-400 border-green-500/20 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20' 
                            : 'bg-white/5 text-[#888] border-white/10 hover:bg-white/10 hover:text-white'
                         }`}
                      >
                         {isActive ? (
                            <span className="flex items-center gap-1"><Check size={10} /> Connected</span>
                         ) : (
                            <span className="flex items-center gap-1">Connect</span>
                         )}
                      </button>
                   </div>
                );
             })}
          </div>
        )}
      </div>
      
      {/* Footer Actions & Profile */}
      <div className="p-4 border-t border-white/5 flex flex-col gap-3">
        {/* User Profile */}
        {user && (
            <div className="flex items-center justify-between bg-[#151515] p-2.5 rounded-xl border border-white/5">
                <div className="flex items-center gap-2.5 overflow-hidden">
                    {user.user_metadata?.avatar_url ? (
                        <img src={user.user_metadata.avatar_url} alt="Profile" className="w-8 h-8 rounded-full border border-white/10" />
                    ) : (
                        <div className="w-8 h-8 rounded-full bg-[#333] flex items-center justify-center text-[#888]"><User size={14} /></div>
                    )}
                    <div className="flex flex-col min-w-0">
                        <span className="text-xs font-semibold text-white truncate">{user.user_metadata?.full_name || 'User'}</span>
                        <span className="text-[10px] text-[#666] truncate">{user.email}</span>
                    </div>
                </div>
                {onSignOut && (
                  <button 
                      onClick={onSignOut}
                      title="Sign Out"
                      className="p-1.5 text-[#666] hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                      <LogOut size={16} />
                  </button>
                )}
            </div>
        )}

        <div className="grid grid-cols-2 gap-2">
            <button
            onClick={onGenerateMindmap}
            className="col-span-1 bg-[#1a1a1a] border border-white/10 hover:bg-[#79B8FF]/10 hover:border-[#79B8FF]/30 text-[#79B8FF] py-2.5 px-2 rounded-lg flex flex-col items-center justify-center gap-1.5 transition-all shadow-lg text-[11px] font-medium group hover:scale-[1.02] active:scale-95 duration-200"
            >
            <Network size={16} className="group-hover:scale-110 transition-transform" />
            Mindmap
            </button>

            <button
            onClick={onGenerateVisualization}
            className="col-span-1 bg-[#1a1a1a] border border-white/10 hover:bg-[#79B8FF]/10 hover:border-[#79B8FF]/30 text-[#79B8FF] py-2.5 px-2 rounded-lg flex flex-col items-center justify-center gap-1.5 transition-all shadow-lg text-[11px] font-medium group hover:scale-[1.02] active:scale-95 duration-200"
            >
            <BarChart size={16} className="group-hover:scale-110 transition-transform" />
            Visualize Data
            </button>
        </div>

        <div className="text-[10px] text-[#444] text-center">
            Powered by Gemini 2.5 Flash
        </div>
      </div>
    </div>
  );
};

export default KnowledgeBaseManager;
