import React, { useState, useEffect } from 'react';
import { AcademicInput, ContentType, ProprietaryFile, UserRole, UsageEvent, ViewEvent } from './types';
import AcademicForm from './components/AcademicForm';
import FullDocumentViewer from './components/FullDocumentViewer';
import AdminDashboard from './components/AdminDashboard';
import StudentLibrary from './components/StudentLibrary';
import Login from './components/Login';
import { generateAcademicContent } from './services/geminiService';

const App: React.FC = () => {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeFile, setActiveFile] = useState<ProprietaryFile | null>(null);
  const [isViewing, setIsViewing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showKeyPicker, setShowKeyPicker] = useState(false);
  
  // Storage for usage tracking
  const [creationLog, setCreationLog] = useState<UsageEvent[]>(() => {
    const saved = localStorage.getItem('creations');
    return saved ? JSON.parse(saved) : [];
  });
  const [viewLog, setViewLog] = useState<ViewEvent[]>(() => {
    const saved = localStorage.getItem('views');
    return saved ? JSON.parse(saved) : [];
  });
  
  // Storage for published content available to students
  const [publishedContent, setPublishedContent] = useState<Array<{ file: ProprietaryFile }>>(() => {
    const saved = localStorage.getItem('library');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('creations', JSON.stringify(creationLog));
  }, [creationLog]);

  useEffect(() => {
    localStorage.setItem('views', JSON.stringify(viewLog));
  }, [viewLog]);

  useEffect(() => {
    localStorage.setItem('library', JSON.stringify(publishedContent));
  }, [publishedContent]);

  const handleGenerate = async (input: AcademicInput) => {
    setLoading(true);
    setError(null);
    setShowKeyPicker(false);
    try {
      const result = await generateAcademicContent(input);
      
      let fileType: 'SESSION_NOTES' | 'QUESTION_PAPER' | 'SESSION_PLAN' = 'SESSION_NOTES';
      if (input.contentType === ContentType.QUESTION_PAPER) fileType = 'QUESTION_PAPER';
      else if (input.contentType === ContentType.SESSION_PLAN) fileType = 'SESSION_PLAN';

      const newFile: ProprietaryFile = {
        type: fileType,
        metadata: {
          teacherName: input.teacherName,
          subject: input.subject,
          grade: input.grade,
          topic: input.chapter || 'Untitled Topic',
          logo: input.logo,
          sourceLink: input.link,
          sourceFile: input.fileContent?.fileName,
          createdAt: new Date().toISOString(),
          isPublished: false
        },
        content: result.text || 'No content generated.',
        groundingSources: result.sources,
        version: '1.3.0'
      };

      const newCreation: UsageEvent = {
        teacherName: input.teacherName,
        contentType: input.contentType,
        topic: input.chapter || 'Untitled',
        timestamp: new Date().toISOString()
      };
      setCreationLog(prev => [...prev, newCreation]);

      setActiveFile(newFile);
      setIsViewing(true);
    } catch (err: any) {
      console.error("App layer catch:", err);
      const msg = err.message?.toLowerCase() || "";
      if (msg.includes('quota') || msg.includes('429') || msg.includes('limit')) {
        setError("Service is busy. Please wait a moment and try again.");
      } else if (msg.includes('api key') || msg.includes('403') || msg.includes('401') || msg.includes('not found')) {
        setError("Invalid or inactive API Key detected. You must select a valid API key from a paid project to continue.");
        setShowKeyPicker(true);
      } else {
        setError(`Generation failed: ${err.message || "Unknown error"}. Check your inputs or try a different reference.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOpenKeyPicker = async () => {
    if (window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
      setError(null);
      setShowKeyPicker(false);
      // After selection, the page might reload or variables update. 
      // User can then click generate again.
    } else {
      window.open('https://ai.google.dev/gemini-api/docs/billing', '_blank');
    }
  };

  const handleOpenFile = (file: ProprietaryFile) => {
    if (userRole === UserRole.STUDENT) {
      const newView: ViewEvent = {
        contentType: file.type as any,
        topic: file.metadata.topic,
        timestamp: new Date().toISOString()
      };
      setViewLog(prev => [...prev, newView]);
    }
    setActiveFile(file);
    setIsViewing(true);
  };

  const handleUpdateActiveFile = (updatedFile: ProprietaryFile) => {
    setActiveFile(updatedFile);
    if (updatedFile.metadata.isPublished) {
      setPublishedContent(prev => {
        const otherContent = prev.filter(item => item.file.metadata.topic !== updatedFile.metadata.topic);
        return [...otherContent, { file: updatedFile }];
      });
    }
  };

  const handleLogout = () => {
    setUserRole(null);
    setIsViewing(false);
    setActiveFile(null);
  };

  if (!userRole) {
    return <Login onLogin={setUserRole} />;
  }

  if (isViewing && activeFile) {
    return (
      <FullDocumentViewer 
        file={activeFile} 
        onClose={() => setIsViewing(false)} 
        onUpdateFile={handleUpdateActiveFile}
        userRole={userRole}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 0012 21a10.003 10.003 0 008.384-4.562l.054.091m-9.936-3.04C8.047 12.479 7 14.414 7 16.582V17a7.003 7.003 0 007 7h.586a1 1 0 00.707-.293l5.414-5.414a1 1 0 00.293-.707V19a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-slate-800 uppercase">teach-con</h1>
            <p className="text-[10px] font-bold text-blue-600 tracking-widest uppercase -mt-1">{userRole} Portal Active</p>
          </div>
        </div>
        
        <button 
          onClick={handleLogout}
          className="bg-slate-50 hover:bg-slate-100 text-slate-700 px-5 py-2.5 rounded-xl text-sm font-black transition-all border border-slate-200 uppercase tracking-widest"
        >
          Logout
        </button>
      </nav>

      <main className="flex-1 flex flex-col items-center p-6 max-w-6xl mx-auto w-full py-12">
        <div className="w-full space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="text-center space-y-3">
            <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tight">
              {userRole === UserRole.ADMIN ? 'usage analytics' : userRole === UserRole.TEACHER ? 'content creator' : 'learning library'}
            </h2>
            <p className="text-slate-500 font-medium">
              {userRole === UserRole.ADMIN ? 'Monitor platform growth and teacher productivity' : 
               userRole === UserRole.TEACHER ? 'Generate high-quality academic materials in seconds' : 
               'Access curated educational content and study materials'}
            </p>
          </div>

          {userRole === UserRole.ADMIN && (
            <AdminDashboard creations={creationLog} views={viewLog} />
          )}

          {userRole === UserRole.TEACHER && (
            <div className="max-w-4xl mx-auto w-full">
              <AcademicForm onSubmit={handleGenerate} isLoading={loading} />
            </div>
          )}

          {userRole === UserRole.STUDENT && (
            <StudentLibrary onOpenFile={handleOpenFile} publishedCreations={publishedContent} />
          )}
          
          {error && (
            <div className="max-w-4xl mx-auto w-full bg-white border border-slate-200 p-8 rounded-[40px] shadow-2xl space-y-6 animate-in fade-in zoom-in">
              <div className="flex gap-4 text-slate-700">
                <div className="bg-red-50 text-red-600 p-3 rounded-2xl self-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="space-y-2">
                  <p className="font-black uppercase text-xs tracking-widest text-slate-400">Security & Configuration Alert</p>
                  <p className="text-lg font-bold text-slate-800 leading-tight">{error}</p>
                  <p className="text-sm text-slate-500 font-medium">
                    This usually occurs if the environment variable <code>API_KEY</code> is missing or if the current project does not have the necessary billing enabled.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                {showKeyPicker && (
                  <button 
                    onClick={handleOpenKeyPicker}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-xl shadow-blue-500/20 active:scale-[0.98]"
                  >
                    Configure API Access
                  </button>
                )}
                <a 
                  href="https://ai.google.dev/gemini-api/docs/billing" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all border border-slate-200 active:scale-[0.98]"
                >
                  Billing Docs
                </a>
                <button 
                  onClick={() => setError(null)}
                  className="px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-all"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 px-6 py-8 flex flex-col md:flex-row justify-between items-center text-slate-400 text-[10px] uppercase font-bold tracking-widest gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span>Secure Platform Active — Role: {userRole}</span>
        </div>
        <span>© 2024 teach-con Academic Content Platform — Engine v5.5.0</span>
      </footer>
    </div>
  );
};

export default App;