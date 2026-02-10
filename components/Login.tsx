
import React, { useState } from 'react';
import { UserRole } from '../types';

interface LoginProps {
  onLogin: (role: UserRole) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [activeMode, setActiveMode] = useState<'login' | 'signup'>('login');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  
  // Signup State
  const [signupData, setSignupData] = useState({ name: '', identifier: '', pass: '' });
  const [signupSuccess, setSignupSuccess] = useState(false);

  const roles = [
    { type: UserRole.ADMIN, desc: 'Manage analytics and users', icon: 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4', pass: '1111' },
    { type: UserRole.TEACHER, desc: 'Create and manage content', icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z', pass: '2222' },
    { type: UserRole.STUDENT, desc: 'Browse and view learning materials', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18 18.246 18.477 16.5 18c-1.746 0-3.332.477-4.5 1.253', pass: '3333' }
  ];

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setPassword('');
    setError(false);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const roleData = roles.find(r => r.type === selectedRole);
    if (roleData && password === roleData.pass) {
      onLogin(selectedRole!);
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (signupData.name && signupData.identifier && signupData.pass) {
      setSignupSuccess(true);
      setTimeout(() => {
        onLogin(UserRole.STUDENT);
      }, 1500);
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans">
      <div className="w-full max-w-4xl space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="text-center space-y-3">
          <div className="inline-flex bg-blue-600 p-3 rounded-2xl text-white mb-4 shadow-xl shadow-blue-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 0012 21a10.003 10.003 0 008.384-4.562l.054.091m-9.936-3.04C8.047 12.479 7 14.414 7 16.582V17a7.003 7.003 0 007 7h.586a1 1 0 00.707-.293l5.414-5.414a1 1 0 00.293-.707V19a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tight">teach-con login</h1>
          <p className="text-slate-500 font-medium">Securely access your academic workspace</p>
        </div>

        {/* Auth Tab Switcher */}
        <div className="flex justify-center mb-8">
          <div className="bg-slate-200/50 p-1.5 rounded-[24px] flex gap-1">
            <button 
              onClick={() => { setActiveMode('login'); setSelectedRole(null); }}
              className={`px-10 py-3.5 rounded-[20px] text-xs font-black uppercase tracking-widest transition-all ${activeMode === 'login' ? 'bg-white text-slate-900 shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Portal Login
            </button>
            <button 
              onClick={() => setActiveMode('signup')}
              className={`px-10 py-3.5 rounded-[20px] text-xs font-black uppercase tracking-widest transition-all ${activeMode === 'signup' ? 'bg-white text-slate-900 shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
            >
              New Student Signup
            </button>
          </div>
        </div>

        {activeMode === 'login' ? (
          <div className="space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {roles.map((role) => (
                <button
                  key={role.type}
                  onClick={() => handleRoleSelect(role.type)}
                  className={`p-8 rounded-[40px] border-2 text-left transition-all group flex flex-col items-start gap-4 h-full ${selectedRole === role.type ? 'bg-white border-blue-600 shadow-2xl scale-105 z-10' : 'bg-white/50 border-transparent hover:border-slate-200 hover:bg-white'}`}
                >
                  <div className={`p-4 rounded-2xl transition-colors ${selectedRole === role.type ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={role.icon} />
                    </svg>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black text-slate-900">{role.type}</h3>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed">{role.desc}</p>
                  </div>
                </button>
              ))}
            </div>

            {selectedRole && (
              <form onSubmit={handleLogin} className="max-w-md mx-auto w-full bg-white p-10 rounded-[40px] shadow-2xl border border-slate-100 space-y-6 animate-in zoom-in duration-300">
                <div className="space-y-2 text-center">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 mb-2">Authenticated Entry: {selectedRole}</p>
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 block mb-2">Access PIN</label>
                  <input 
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••"
                    className={`w-full px-6 py-5 rounded-2xl border ${error ? 'border-red-500 focus:ring-red-500/10' : 'border-slate-200 focus:ring-blue-500/10 focus:border-blue-500'} bg-slate-50 outline-none transition-all text-2xl tracking-[0.5em] text-center font-black`}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-5 rounded-2xl bg-slate-900 text-white font-black text-sm uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 active:scale-[0.98]"
                >
                  Enter Dashboard
                </button>
                {error && <p className="text-center text-red-500 text-xs font-bold uppercase tracking-widest">Incorrect Access Code</p>}
              </form>
            )}
          </div>
        ) : (
          <div className="max-w-lg mx-auto w-full bg-white p-12 rounded-[50px] shadow-2xl border border-slate-100 space-y-8 animate-in slide-in-from-right-8 duration-500">
            <div className="space-y-2 text-center">
              <h2 className="text-2xl font-black text-slate-900">Create Student Account</h2>
              <p className="text-sm text-slate-400 font-medium">Join our community of verified learners</p>
            </div>
            
            <form onSubmit={handleSignup} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Full Name</label>
                <input 
                  type="text"
                  required
                  value={signupData.name}
                  onChange={(e) => setSignupData({...signupData, name: e.target.value})}
                  placeholder="John Doe"
                  className="w-full px-7 py-4 rounded-3xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-bold text-slate-700"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Phone or Email Address</label>
                <input 
                  type="text"
                  required
                  value={signupData.identifier}
                  onChange={(e) => setSignupData({...signupData, identifier: e.target.value})}
                  placeholder="+91 00000 00000 or email@domain.com"
                  className="w-full px-7 py-4 rounded-3xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-bold text-slate-700"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Create Password</label>
                <input 
                  type="password"
                  required
                  value={signupData.pass}
                  onChange={(e) => setSignupData({...signupData, pass: e.target.value})}
                  placeholder="••••••••"
                  className="w-full px-7 py-4 rounded-3xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-bold text-slate-700"
                />
              </div>

              <button
                type="submit"
                className={`w-full py-5 rounded-[24px] font-black text-sm uppercase tracking-widest transition-all shadow-xl active:scale-[0.98] mt-4 flex items-center justify-center gap-3 ${signupSuccess ? 'bg-green-500 text-white' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/20'}`}
              >
                {signupSuccess ? (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Account Verified!
                  </>
                ) : 'Complete Signup'}
              </button>
            </form>
            
            <p className="text-[10px] text-center text-slate-400 font-bold uppercase tracking-[0.2em] px-8 leading-relaxed">
              Shared access requires verification. By signing up, you agree to our secure content usage policy.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
