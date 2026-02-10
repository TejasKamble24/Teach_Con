
import React, { useState, useRef } from 'react';
import { AcademicInput, ContentType, DifficultyLevel, QuestionType } from '../types';

interface AcademicFormProps {
  onSubmit: (data: AcademicInput) => void;
  isLoading: boolean;
}

const SUBJECT_OPTIONS = ["Science", "Maths", "English", "History", "Geography", "Other"];

const AcademicForm: React.FC<AcademicFormProps> = ({ onSubmit, isLoading }) => {
  const [activeRefTab, setActiveRefTab] = useState<'file' | 'link'>('file');
  const [formData, setFormData] = useState<AcademicInput>({
    contentType: ContentType.SESSION_PLAN,
    teacherName: '',
    teacherContact: '',
    subject: SUBJECT_OPTIONS[0],
    grade: '',
    chapter: '',
    difficulty: DifficultyLevel.MEDIUM,
    questionTypes: QuestionType.MIXED,
    duration: '60 mins',
    logo: '',
    link: ''
  });

  const [customSubject, setCustomSubject] = useState('');
  const [referenceFile, setReferenceFile] = useState<{ name: string; type: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const refFileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const applyFormatting = (prefix: string, suffix: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selected = text.substring(start, end);
    const before = text.substring(0, start);
    const after = text.substring(end);

    const newText = before + prefix + selected + suffix + after;
    setFormData(prev => ({ ...prev, chapter: newText }));
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, end + prefix.length);
    }, 0);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, logo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReferenceFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        let contentData = '';
        const isBinary = file.type === 'application/pdf' || file.type.startsWith('image/');
        
        if (isBinary) {
          contentData = (reader.result as string).split(',')[1];
        } else {
          contentData = reader.result as string;
        }

        setFormData(prev => ({
          ...prev,
          fileContent: {
            data: contentData,
            mimeType: file.type || 'application/octet-stream',
            fileName: file.name
          }
        }));
        setReferenceFile({ name: file.name, type: file.type });
      };

      if (file.type === 'application/pdf' || file.type.startsWith('image/')) {
        reader.readAsDataURL(file);
      } else {
        reader.readAsText(file);
      }
    }
  };

  const removeReferenceFile = () => {
    setFormData(prev => ({ ...prev, fileContent: undefined }));
    setReferenceFile(null);
    if (refFileInputRef.current) refFileInputRef.current.value = '';
  };

  const removeLogo = () => {
    setFormData(prev => ({ ...prev, logo: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const submissionData = { ...formData };
    if (formData.subject === 'Other') {
      submissionData.subject = customSubject || 'Other';
    }
    // Clean up inputs based on active tab
    if (activeRefTab === 'file') submissionData.link = '';
    else submissionData.fileContent = undefined;

    onSubmit(submissionData);
  };

  // Determine if manual topic is mandatory based on presence of uploaded file or link
  // Fixed TS18048: Safely access link by providing a fallback empty string
  const isReferenceProvided = !!referenceFile || (activeRefTab === 'link' && (formData.link || '').trim().length > 0);

  return (
    <form onSubmit={handleSubmit} className="bg-white p-8 md:p-10 rounded-[32px] shadow-xl shadow-slate-200/50 border border-slate-200 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="col-span-1 md:col-span-2">
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">What do you want to create?</label>
          <div className="flex p-1 bg-slate-100 rounded-2xl gap-1 overflow-x-auto">
            {[ContentType.SESSION_PLAN, ContentType.SESSION_NOTES, ContentType.QUESTION_PAPER].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, contentType: type }))}
                className={`flex-1 min-w-[120px] py-3 px-4 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${formData.contentType === type ? 'bg-white text-blue-600 shadow-md' : 'text-slate-500 hover:bg-slate-200/50'}`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Improved Reference Content Section */}
        <div className="col-span-1 md:col-span-2">
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Reference Content (Optional)</label>
          <div className="bg-slate-50 border border-slate-200 rounded-3xl overflow-hidden">
            <div className="flex border-b border-slate-200 bg-slate-100/50 p-1">
              <button 
                type="button"
                onClick={() => setActiveRefTab('file')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold uppercase tracking-wider rounded-2xl transition-all ${activeRefTab === 'file' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
                Upload File
              </button>
              <button 
                type="button"
                onClick={() => setActiveRefTab('link')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold uppercase tracking-wider rounded-2xl transition-all ${activeRefTab === 'link' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                Web Link
              </button>
            </div>

            <div className="p-4">
              {activeRefTab === 'file' ? (
                <div 
                  className={`p-6 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center text-center gap-2 ${referenceFile ? 'border-blue-200 bg-blue-50/20' : 'border-slate-200 hover:bg-white hover:border-slate-300 cursor-pointer'}`}
                  onClick={() => !referenceFile && refFileInputRef.current?.click()}
                >
                  <input 
                    type="file" 
                    ref={refFileInputRef}
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,image/*" 
                    onChange={handleReferenceFileUpload} 
                    className="hidden" 
                  />
                  {referenceFile ? (
                    <div className="flex items-center gap-3 w-full">
                      <div className="bg-blue-600 p-2.5 rounded-xl text-white shadow-lg shadow-blue-200">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div className="flex-1 text-left overflow-hidden">
                        <p className="text-sm font-bold text-slate-700 truncate">{referenceFile.name}</p>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Document Ready</p>
                      </div>
                      <button 
                        type="button" 
                        onClick={(e) => { e.stopPropagation(); removeReferenceFile(); }}
                        className="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-colors"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-slate-400 border border-slate-100">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                      </div>
                      <p className="text-sm font-bold text-slate-600">Select Document</p>
                      <p className="text-[10px] text-slate-400 uppercase font-black tracking-tighter">PDF • Word • Excel • Img • Text</p>
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9-9c1.657 0 3 4.03 3 9s-1.343 9-3 9m0-18c-1.657 0-3 4.03-3 9s1.343 9 3 9m-9-9h18" />
                      </svg>
                    </div>
                    <input 
                      type="url"
                      name="link"
                      value={formData.link || ''}
                      onChange={handleChange}
                      placeholder="https://example.com/topic-info"
                      className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none text-sm font-medium bg-white"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 px-2 flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    AI will use Google Search grounding to process public web content.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-span-1 md:col-span-2">
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Institution Logo</label>
          <div className="flex items-center gap-4">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="w-16 h-16 rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all bg-slate-50 overflow-hidden shrink-0"
            >
              {formData.logo ? (
                <img src={formData.logo} alt="Logo" className="w-full h-full object-contain" />
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 00-2 2z" />
                </svg>
              )}
            </div>
            <div className="flex-1">
              <input type="file" ref={fileInputRef} accept="image/*" onChange={handleLogoUpload} className="hidden" />
              <p className="text-[10px] text-slate-400 leading-tight">Displayed on generated document header.</p>
              {formData.logo && (
                <button type="button" onClick={removeLogo} className="text-[10px] font-bold text-red-500 uppercase mt-1">Remove</button>
              )}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Teacher Identity</label>
          <input 
            type="text" 
            name="teacherName"
            required
            value={formData.teacherName}
            onChange={handleChange}
            placeholder="e.g. Swaraj"
            className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none text-slate-700 font-medium"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Contact Details</label>
          <input 
            type="text" 
            name="teacherContact"
            required
            value={formData.teacherContact}
            onChange={handleChange}
            placeholder="e.g. 1234567890"
            className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none text-slate-700 font-medium"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Subject Area</label>
          <div className="space-y-3">
            <select 
              name="subject"
              required
              value={formData.subject}
              onChange={handleChange}
              className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none text-slate-700 font-medium bg-white"
            >
              {SUBJECT_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
            {formData.subject === 'Other' && (
              <input 
                type="text" 
                required
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                placeholder="Type your subject..."
                className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none text-slate-700 font-medium animate-in fade-in slide-in-from-top-1"
              />
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Class</label>
          <input 
            type="text" 
            name="grade"
            required
            value={formData.grade}
            onChange={handleChange}
            placeholder="e.g. 10"
            className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none text-slate-700 font-medium"
          />
        </div>

        <div className="col-span-1 md:col-span-2">
          <div className="flex justify-between items-center mb-2 ml-1">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">
              Chapter or Topic {isReferenceProvided ? '(Optional)' : ''}
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => applyFormatting('**', '**')} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors shadow-sm text-xs font-bold">B</button>
              <button type="button" onClick={() => applyFormatting('_', '_')} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors shadow-sm text-xs italic">I</button>
              <button type="button" onClick={() => applyFormatting('• ')} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors shadow-sm text-xs">•</button>
            </div>
          </div>
          <textarea 
            ref={textareaRef}
            name="chapter"
            required={!isReferenceProvided}
            value={formData.chapter}
            onChange={handleChange}
            placeholder={isReferenceProvided ? "Optionally specify a specific section of the file to focus on..." : "Specify what this session should cover..."}
            className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none text-slate-700 font-medium min-h-[100px] resize-y"
          />
        </div>

        {formData.contentType === ContentType.QUESTION_PAPER && (
          <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Difficulty</label>
              <select name="difficulty" value={formData.difficulty} onChange={handleChange} className="w-full bg-white px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 outline-none">
                <option value={DifficultyLevel.EASY}>Easy</option>
                <option value={DifficultyLevel.MEDIUM}>Medium</option>
                <option value={DifficultyLevel.HARD}>Hard</option>
                <option value={DifficultyLevel.MIXED}>Mixed</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Type</label>
              <select name="questionTypes" value={formData.difficulty} onChange={handleChange} className="w-full bg-white px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 outline-none">
                <option value={QuestionType.MCQ}>MCQ</option>
                <option value={QuestionType.SHORT_ANSWER}>Short Answer</option>
                <option value={QuestionType.LONG_ANSWER}>Long Answer</option>
                <option value={QuestionType.MIXED}>Mixed</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Duration</label>
              <input type="text" name="duration" value={formData.duration} onChange={handleChange} className="w-full bg-white px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 outline-none" />
            </div>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className={`w-full py-4 rounded-2xl font-black text-white transition-all shadow-xl active:scale-[0.98] ${isLoading ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20'}`}
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-3">
            <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Generating Secure {formData.contentType}...
          </span>
        ) : (
          `Generate ${formData.contentType}`
        )}
      </button>
    </form>
  );
};

export default AcademicForm;
