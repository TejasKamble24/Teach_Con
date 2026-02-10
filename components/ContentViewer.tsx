
import React from 'react';
import { ProprietaryFile } from '../types';

interface ContentViewerProps {
  file: ProprietaryFile | null;
}

const ContentViewer: React.FC<ContentViewerProps> = ({ file }) => {
  if (!file) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="text-lg font-medium">No Content to Display</p>
        <p className="text-sm">Generate content or upload a proprietary file</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded text-[10px] uppercase ${file.type === 'SESSION_NOTES' ? 'bg-green-600' : 'bg-blue-600'}`}>
              {file.type.replace('_', ' ')}
            </span>
            {file.metadata.topic}
          </h2>
          <p className="text-slate-400 text-xs">By {file.metadata.teacherName} • {file.metadata.subject} • {file.metadata.grade}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400">Created: {new Date(file.metadata.createdAt).toLocaleDateString()}</p>
          <p className="text-[10px] monospace text-slate-500">v{file.version}</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-8 prose max-w-none">
        <div className="whitespace-pre-wrap font-sans text-slate-800 text-base leading-relaxed">
          {file.content}
        </div>
      </div>

      <div className="bg-slate-50 border-t border-slate-200 px-6 py-3 flex justify-between items-center">
        <span className="text-xs text-slate-500 italic">This content is restricted to the Learning Management System only.</span>
        <button 
          onClick={() => window.print()}
          className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
          Print/Save PDF
        </button>
      </div>
    </div>
  );
};

export default ContentViewer;
