

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect } from 'react';
import { X, Check, Shield, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { IntegrationId } from '../types';

interface IntegrationAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  serviceId: IntegrationId | null;
  serviceName: string;
  serviceIcon: React.FC<any>;
  serviceColor: string;
}

const PERMISSIONS_MAP: Record<string, string[]> = {
  gmail: [
    'View your email messages and settings',
    'View your email address',
    'See and download your exact contacts'
  ],
  calendar: [
    'See, edit, share, and permanently delete all the calendars you can access using Google Calendar',
    'View your primary calendar'
  ],
  slack: [
    'View messages in channels that Genna has been added to',
    'View basic information about public channels in your workspace',
    'Send messages as Genna'
  ],
  github: [
    'Read access to code',
    'Read access to issues',
    'Read access to pull requests'
  ],
  notion: [
    'View pages shared with this integration',
    'View databases and their properties',
    'Read page content'
  ]
};

const IntegrationAuthModal: React.FC<IntegrationAuthModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  serviceId,
  serviceName,
  serviceIcon: Icon,
  serviceColor
}) => {
  const [step, setStep] = useState<'account-select' | 'consent' | 'connecting' | 'success'>('consent');
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  
  // Google Sign-In Form State
  const [emailInput, setEmailInput] = useState('');
  const [emailError, setEmailError] = useState('');

  const isGoogleService = serviceId === 'gmail' || serviceId === 'calendar';

  useEffect(() => {
    if (isOpen) {
        // If it's Google, start with account selection to mimic OAuth
        if (isGoogleService) {
            setStep('account-select');
            setSelectedAccount(null);
            setEmailInput('');
            setEmailError('');
        } else {
            setStep('consent');
        }
    }
  }, [isOpen, serviceId, isGoogleService]);

  const handleNextStep = () => {
    if (!emailInput.trim()) {
        setEmailError('Enter an email or phone number');
        return;
    }
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInput)) {
        setEmailError('Enter a valid email address');
        return;
    }

    setSelectedAccount(emailInput);
    setStep('consent');
  };

  const handleAuthorize = () => {
    setStep('connecting');
    // Simulate network delay
    setTimeout(() => {
      setStep('success');
      // Close after success
      setTimeout(() => {
        onConfirm();
      }, 1000);
    }, 2000);
  };

  if (!isOpen || !serviceId) return null;

  const permissions = PERMISSIONS_MAP[serviceId] || ['Read basic profile info'];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm animate-fade-in-up"
        onClick={onClose}
      />

      {/* Modal Window */}
      <div className="relative w-full max-w-md bg-[#121212] border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-zoom-in flex flex-col">
        
        {/* Header with Service Brand */}
        <div className="relative h-24 flex flex-col items-center justify-center border-b border-white/5 bg-gradient-to-b from-white/5 to-transparent">
             <button 
                onClick={onClose}
                className="absolute top-4 right-4 p-2 text-[#666] hover:text-white bg-black/20 hover:bg-white/10 rounded-full transition-all"
             >
                <X size={16} />
             </button>

             <div className="flex items-center gap-4 relative z-10">
                 {/* Genna Logo Placeholder */}
                 <div className="w-10 h-10 bg-black rounded-xl border border-white/10 flex items-center justify-center">
                    <div className="grid grid-cols-2 gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-orange-500"/>
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500"/>
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500"/>
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500"/>
                    </div>
                 </div>
                 
                 <ArrowRight className="text-[#444]" size={18} />

                 {/* Service Logo */}
                 <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg"
                    style={{ backgroundColor: serviceColor }}
                 >
                    <Icon size={20} color={serviceId === 'github' || serviceId === 'notion' ? 'black' : 'white'} />
                 </div>
             </div>
        </div>

        {/* Content Body */}
        <div className="p-8 flex-grow flex flex-col items-center text-center">
            
            {/* Step 1: Google Account Selection (Realistic Form) */}
            {step === 'account-select' && (
                <>
                    <h3 className="text-xl font-medium text-white mb-2">
                        Sign in
                    </h3>
                    <p className="text-base text-white mb-8">
                        to continue to <span className="font-bold">Genna</span>
                    </p>

                    <div className="w-full mb-8 text-left">
                        <div className={`relative border rounded px-3 py-3 transition-colors ${emailError ? 'border-red-500' : 'border-[#5f6368] focus-within:border-[#8ab4f8]'}`}>
                            <label className="text-[10px] font-medium text-[#8ab4f8] absolute -top-2 left-2 bg-[#121212] px-1">Email or phone</label>
                            <input 
                                type="email"
                                className="w-full bg-transparent text-white text-base outline-none h-6 placeholder-transparent"
                                placeholder="Email or phone"
                                value={emailInput}
                                onChange={(e) => { setEmailInput(e.target.value); setEmailError(''); }}
                                onKeyDown={(e) => e.key === 'Enter' && handleNextStep()}
                                autoFocus
                            />
                        </div>
                        {emailError && (
                            <div className="flex items-center gap-2 mt-2 text-xs text-red-500 text-left">
                                <AlertCircle size={12} /> {emailError}
                            </div>
                        )}
                        <button className="text-[#8ab4f8] text-sm font-medium mt-2 hover:bg-white/5 rounded px-1 -ml-1 py-0.5 transition-colors">
                            Forgot email?
                        </button>
                    </div>

                    <div className="text-left w-full text-sm text-[#888] mb-10 leading-relaxed">
                        Not your computer? Use Guest mode to sign in privately. <a href="#" className="text-[#8ab4f8] hover:underline">Learn more</a>
                    </div>

                    <div className="flex justify-between items-center w-full mt-auto">
                        <button className="text-[#8ab4f8] text-sm font-medium hover:bg-white/5 px-2 py-2 rounded transition-colors">
                            Create account
                        </button>
                        <button 
                            onClick={handleNextStep}
                            className="bg-[#8ab4f8] text-[#1f1f1f] font-bold px-6 py-2 rounded-[20px] hover:bg-[#a6c8ff] transition-colors"
                        >
                            Next
                        </button>
                    </div>
                </>
            )}

            {/* Step 2: Consent */}
            {step === 'consent' && (
                <>
                    <h3 className="text-xl font-bold text-white mb-2">
                        Connect {serviceName}
                    </h3>
                    {selectedAccount && (
                         <div className="flex items-center gap-2 mb-4 px-3 py-1 rounded-full bg-white/5 border border-white/5">
                            <div className="w-5 h-5 rounded-full bg-purple-600 text-[10px] flex items-center justify-center text-white font-bold">
                                {selectedAccount.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-sm text-[#ccc] font-medium">{selectedAccount}</span>
                         </div>
                    )}
                    <p className="text-sm text-[#888] mb-6">
                        Genna is requesting access to your {serviceName} data.
                    </p>

                    <div className="w-full bg-[#1a1a1a] rounded-xl border border-white/5 p-4 mb-8 text-left max-h-[200px] overflow-y-auto custom-scrollbar">
                        <div className="flex items-center gap-2 mb-3 text-xs font-bold text-[#666] uppercase tracking-wider">
                            <Lock size={12} /> Requested Permissions
                        </div>
                        <ul className="space-y-3">
                            {permissions.map((perm, i) => (
                                <li key={i} className="flex items-start gap-3 text-sm text-[#ccc]">
                                    <Check size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                                    <span className="leading-tight">{perm}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="w-full space-y-3">
                        <button
                            onClick={handleAuthorize}
                            className="w-full py-3 px-4 bg-[#79B8FF] hover:bg-[#91caff] text-black font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-[#79B8FF]/20"
                        >
                            Authorize Access
                        </button>
                        <button
                            onClick={onClose}
                            className="w-full py-3 px-4 bg-transparent hover:bg-white/5 text-[#888] hover:text-white font-medium rounded-xl transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                    
                    <div className="mt-6 flex items-center justify-center gap-2 text-[10px] text-[#444]">
                        <Shield size={10} />
                        <span>This connection is simulated for demonstration purposes.</span>
                    </div>
                </>
            )}

            {/* Step 3: Connecting Loader */}
            {step === 'connecting' && (
                <div className="py-12 flex flex-col items-center">
                    <div className="relative w-16 h-16 mb-6">
                        <div className="absolute inset-0 border-4 border-[#333] rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-[#79B8FF] border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <h4 className="text-lg font-medium text-white mb-1">Connecting to {serviceName}...</h4>
                    <p className="text-xs text-[#666]">Verifying credentials & tokens</p>
                </div>
            )}

            {/* Step 4: Success */}
            {step === 'success' && (
                <div className="py-12 flex flex-col items-center animate-fade-in-up">
                    <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-6 border border-green-500/50 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
                        <Check size={32} strokeWidth={3} />
                    </div>
                    <h4 className="text-lg font-bold text-white mb-1">Successfully Connected!</h4>
                    <p className="text-xs text-[#666]">Redirecting back to Knowledge Base...</p>
                </div>
            )}

        </div>

      </div>
    </div>
  );
};

export default IntegrationAuthModal;
