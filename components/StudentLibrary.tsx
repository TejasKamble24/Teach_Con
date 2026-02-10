
import React, { useState } from 'react';
import { ProprietaryFile, ContentType } from '../types';

interface StudentLibraryProps {
  onOpenFile: (file: ProprietaryFile) => void;
  publishedCreations: Array<{ file: ProprietaryFile }>;
}

const StudentLibrary: React.FC<StudentLibraryProps> = ({ onOpenFile, publishedCreations }) => {
  const [filter, setFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const filtered = publishedCreations.filter(item => {
    const matchSearch = item.file.metadata.topic.toLowerCase().includes(filter.toLowerCase()) ||
                        item.file.metadata.subject.toLowerCase().includes(filter.toLowerCase());
    const matchType = typeFilter === 'all' || item.file.type === typeFilter;
    return matchSearch && matchType;
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content) as ProprietaryFile;
        onOpenFile(parsed);
      } catch (err) {
        alert("Invalid file format. Please upload a valid .tmnote, .tmexam, or .tmplan file.");
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset for next upload
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 w-full max-w-5xl mx-auto">
      {/* Primary Actions Area */}
      <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-2xl space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Offline Study</h3>
            <p className="text-sm text-slate-500 font-medium leading-relaxed max-w-md">
              Have a downloaded study file? Use the secure viewer to open and study your materials anytime.
            </p>
          </div>
          <label className="group relative cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-10 py-5 rounded-[24px] font-black text-sm uppercase tracking-widest transition-all shadow-xl shadow-blue-500/30 flex items-center gap-3 active:scale-95 shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Upload and Study
            <input type="file" className="hidden" accept=".tmnote,.tmexam,.tmplan" onChange={handleFileUpload} />
          </label>
        </div>

        <div className="h-px bg-slate-100 w-full"></div>

        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full">
              <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input 
                type="text" 
                placeholder="Search the learning library..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full pl-12 pr-6 py-5 rounded-[20px] border border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none text-sm font-semibold"
              />
            </div>
            <select 
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full md:w-auto px-6 py-5 rounded-[20px] border border-slate-100 bg-slate-50 font-black text-xs uppercase tracking-widest outline-none cursor-pointer hover:bg-slate-100 transition-all"
            >
              <option value="all">All Material</option>
              <option value="SESSION_PLAN">Plans</option>
              <option value="SESSION_NOTES">Notes</option>
              <option value="QUESTION_PAPER">Exams</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item, i) => (
              <div 
                key={i} 
                onClick={() => onOpenFile(item.file)}
                className="group p-7 rounded-[32px] border border-slate-50 bg-slate-50/50 hover:bg-white hover:border-blue-100 hover:shadow-2xl transition-all cursor-pointer relative overflow-hidden flex flex-col min-h-[180px]"
              >
                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-6">
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${item.file.type === 'SESSION_NOTES' ? 'bg-green-100 text-green-700' : item.file.type === 'QUESTION_PAPER' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                      {item.file.type.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Class {item.file.metadata.grade}</span>
                  </div>
                  <h4 className="text-xl font-black text-slate-800 mb-2 leading-tight group-hover:text-blue-600 transition-colors">{item.file.metadata.topic}</h4>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-6">{item.file.metadata.subject}</p>
                  
                  <div className="mt-auto pt-4 border-t border-slate-100/50 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase">
                      <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[8px] text-slate-500">
                        {item.file.metadata.teacherName.charAt(0)}
                      </div>
                      {item.file.metadata.teacherName}
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </div>
                  </div>
                </div>
                <div className="absolute top-0 right-0 -mr-6 -mt-6 w-32 h-32 bg-blue-600 opacity-0 group-hover:opacity-5 rounded-full transition-all duration-500 blur-2xl"></div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="col-span-full py-24 text-center space-y-6">
                <div className="w-20 h-20 bg-slate-100 rounded-[30px] flex items-center justify-center mx-auto text-slate-200">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18 18.246 18.477 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <div className="space-y-2">
                  <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-xs">No Content Found</p>
                  <p className="text-slate-400 text-sm font-medium">Try checking your spelling or uploading a study file from your device.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentLibrary;
