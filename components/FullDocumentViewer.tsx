
import React, { useState, useEffect } from 'react';
import { ProprietaryFile, UserRole } from '../types';

interface FullDocumentViewerProps {
  file: ProprietaryFile;
  onClose: () => void;
  onUpdateFile?: (updatedFile: ProprietaryFile) => void;
  userRole: UserRole;
}

const FullDocumentViewer: React.FC<FullDocumentViewerProps> = ({ file, onClose, onUpdateFile, userRole }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(file.content);
  const [isPublished, setIsPublished] = useState(!!file.metadata.isPublished);
  const [showShareToast, setShowShareToast] = useState(false);

  const isStudent = userRole === UserRole.STUDENT;

  useEffect(() => {
    setEditedContent(file.content);
    setIsPublished(!!file.metadata.isPublished);
  }, [file]);

  const handleShare = async () => {
    const shareData = {
      title: 'Teach-Con Academic Platform',
      text: `Hey! Check out this document: "${file.metadata.topic}". Join Teach-Con to access secure academic materials. You'll need to sign up with your phone or email.`,
      url: window.location.origin,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(window.location.origin);
        setShowShareToast(true);
        setTimeout(() => setShowShareToast(false), 3000);
      } catch (err) {
        alert("Failed to copy link.");
      }
    }
  };

  const handleExport = () => {
    let extension = '.tmnote';
    if (file.type === 'QUESTION_PAPER') extension = '.tmexam';
    else if (file.type === 'SESSION_PLAN') extension = '.tmplan';
    
    const fileName = `${file.metadata.topic.replace(/\s+/g, '_').toLowerCase()}${extension}`;
    const blob = new Blob([JSON.stringify({ ...file, content: editedContent, metadata: { ...file.metadata, isPublished } })], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSave = () => {
    const updatedFile = {
      ...file,
      content: editedContent,
      metadata: { ...file.metadata, isPublished }
    };
    onUpdateFile?.(updatedFile);
    setIsEditing(false);
  };

  const handlePublish = () => {
    const nextPublishedStatus = !isPublished;
    setIsPublished(nextPublishedStatus);
    const updatedFile = {
      ...file,
      content: editedContent,
      metadata: { ...file.metadata, isPublished: nextPublishedStatus }
    };
    onUpdateFile?.(updatedFile);
  };

  const getTypeColor = () => {
    switch(file.type) {
      case 'QUESTION_PAPER': return 'bg-blue-600';
      case 'SESSION_PLAN': return 'bg-purple-600';
      default: return 'bg-green-600';
    }
  };

  const renderFormattedContent = (content: string) => {
    if (isEditing) {
      return (
        <textarea
          value={editedContent}
          onChange={(e) => setEditedContent(e.target.value)}
          className="w-full min-h-[600px] p-6 text-slate-800 font-mono text-sm border-2 border-blue-100 rounded-2xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-400 outline-none transition-all leading-relaxed"
          placeholder="Edit your academic content here..."
        />
      );
    }

    const motivationRegex = /\[MOTIVATION\]([\s\S]*?)\[\/MOTIVATION\]/g;
    const parts = content.split(motivationRegex);
    const motivationMatches = content.match(motivationRegex);

    return (
      <div className="space-y-6">
        {parts.map((part, index) => {
          const isMotivation = motivationMatches?.some(m => m.includes(part.trim()) && part.trim().length > 0);

          if (isMotivation) {
            return (
              <div key={index} className="my-10 p-6 bg-blue-50 border-l-4 border-blue-600 rounded-r-xl shadow-sm italic text-blue-900 font-medium text-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-400 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                {part.trim()}
              </div>
            );
          }

          const cleanedText = part
            .replace(/\*\*/g, '')
            .replace(/###/g, '')
            .replace(/##/g, '')
            .replace(/# /g, '')
            .replace(/\* /g, '• ')
            .trim();

          if (!cleanedText) return null;

          return (
            <div key={index} className="whitespace-pre-wrap leading-[1.8] text-slate-800">
              {cleanedText}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-md flex flex-col overflow-hidden animate-in fade-in duration-300">
      {/* Viewer Header / Toolbar */}
      <div className="bg-slate-900 text-white px-6 py-4 flex flex-wrap gap-4 justify-between items-center shadow-2xl z-20">
        <div className="flex items-center gap-4">
          <button 
            onClick={onClose}
            className="hover:bg-white/10 p-2 rounded-full transition-colors flex items-center justify-center group"
            title="Back to Dashboard"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <div>
            <h2 className="text-sm font-bold tracking-tight flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded-[4px] text-[10px] uppercase font-black ${getTypeColor()}`}>
                {file.type.replace('_', ' ')}
              </span>
              {file.metadata.topic}
              {isPublished && (
                <span className="bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-0.5 rounded-[4px] text-[9px] font-black uppercase tracking-tighter ml-1 flex items-center gap-1">
                  <span className="w-1 h-1 bg-green-400 rounded-full animate-pulse"></span>
                  Final Content
                </span>
              )}
              {isStudent && (
                <span className="bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-[4px] text-[9px] font-black uppercase tracking-tighter ml-1">
                  Study Mode
                </span>
              )}
            </h2>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
              Secure Document • v{file.version}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isStudent ? (
            <div className="flex items-center gap-3">
              <button 
                onClick={handleShare}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 border border-indigo-500 active:scale-[0.98] shadow-lg shadow-indigo-500/20"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                Share to Friend
              </button>
              <button 
                onClick={handleExport}
                className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 border border-blue-500 active:scale-[0.98] shadow-lg shadow-blue-500/20"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Download
              </button>
            </div>
          ) : (
            <>
              {isEditing ? (
                <>
                  <button 
                    onClick={() => { setIsEditing(false); setEditedContent(file.content); }}
                    className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all border border-white/10"
                  >
                    Discard
                  </button>
                  <button 
                    onClick={handleSave}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all border border-blue-500"
                  >
                    Save Edits
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border border-white/10"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit
                  </button>
                  <button 
                    onClick={handlePublish}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${isPublished ? 'bg-green-600 border-green-500 hover:bg-green-500' : 'bg-white/10 border-white/10 hover:bg-white/20'}`}
                  >
                    {isPublished ? (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Published
                      </>
                    ) : 'Publish as Final'}
                  </button>
                  <button 
                    onClick={() => window.print()}
                    className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border border-white/10"
                  >
                    Print
                  </button>
                  <button 
                    onClick={handleExport}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all border border-blue-500"
                  >
                    Export
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Share Toast */}
      {showShareToast && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-8 py-4 rounded-3xl shadow-2xl z-[200] flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="bg-green-500 p-1 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <span className="text-xs font-black uppercase tracking-widest">App Link Copied!</span>
        </div>
      )}

      {/* Document Scrollable Area */}
      <div className="flex-1 overflow-y-auto bg-slate-200/50 document-scroll-container">
        <div className="py-12 flex flex-col items-center">
          <div className="w-full max-w-[210mm] bg-white shadow-2xl relative animate-in slide-in-from-bottom-8 duration-500 ease-out print:shadow-none print:w-full print:p-0 flex flex-col">
            <div className="p-12 md:p-20 flex-1 flex flex-col relative z-10 bg-white min-h-[297mm]">
              {file.metadata.logo && (
                <div className="mb-12 border-b-2 border-slate-100 pb-8 flex flex-col items-center">
                  <img src={file.metadata.logo} alt="Header" className="max-h-24 w-auto object-contain mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">Certified Academic Material</p>
                </div>
              )}
              
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none overflow-hidden print:hidden">
                <span className="text-9xl font-black rotate-[-45deg] whitespace-nowrap uppercase">
                  {isPublished ? 'FINAL CONTENT' : 'SECURE PLATFORM'}
                </span>
              </div>
              
              <article className="relative z-10 font-sans text-slate-800 text-[1.15rem]">
                {renderFormattedContent(editedContent)}
                
                {!isEditing && file.groundingSources && file.groundingSources.length > 0 && (
                  <div className="mt-12 pt-8 border-t border-slate-100 print:hidden">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Verification Sources</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {file.groundingSources.map((source, i) => (
                        <a 
                          key={i}
                          href={source.uri} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 bg-slate-50 hover:bg-blue-50 rounded-xl border border-slate-200 hover:border-blue-200 transition-all group"
                        >
                          <div className="bg-white p-2 rounded-lg text-slate-400 group-hover:text-blue-500 shadow-sm transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                          </div>
                          <span className="text-xs font-bold text-slate-600 group-hover:text-blue-700 truncate">{source.title}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </article>

              <div className="mt-auto pt-16 flex justify-between items-end text-slate-400 shrink-0">
                <div className="space-y-1">
                  <p className="text-[9px] font-bold uppercase tracking-widest leading-none">Confidential</p>
                  <p className="text-[10px] font-medium">Generated by AI Secure Engine</p>
                  {(file.metadata.sourceLink || file.metadata.sourceFile) && (
                    <p className="text-[8px] italic text-slate-300 uppercase">
                      Based on: {file.metadata.sourceLink || file.metadata.sourceFile}
                    </p>
                  )}
                </div>
                <div className="text-right space-y-1">
                  {isPublished && (
                    <p className="text-[10px] font-black text-green-600 uppercase tracking-tighter border-b border-green-100 pb-1 mb-1">Status: Final</p>
                  )}
                  <p className="text-[9px] monospace text-slate-300">ID: {Math.random().toString(36).substr(2, 6).toUpperCase()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .document-scroll-container {
          background-image: radial-gradient(#cbd5e1 0.7px, transparent 0.7px);
          background-size: 30px 30px;
        }
        @media print {
          @page { size: A4; margin: 0; }
          body { background: white !important; margin: 0 !important; }
          .fixed, .bg-slate-900, .document-scroll-container { position: static !important; background: white !important; }
          .document-scroll-container { padding: 0 !important; display: block !important; overflow: visible !important; }
          .max-w-\\[210mm\\] { width: 100% !important; max-width: none !important; min-height: 0 !important; margin: 0 !important; box-shadow: none !important; }
          .max-w-\\[210mm\\] > div { padding: 2cm !important; }
          .prose, .whitespace-pre-wrap { font-size: 12pt !important; }
        }
      `}</style>
    </div>
  );
};

export default FullDocumentViewer;
