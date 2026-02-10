
import React from 'react';
import { ContentType, UsageEvent, ViewEvent } from '../types';

interface AdminDashboardProps {
  creations: UsageEvent[];
  views: ViewEvent[];
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ creations, views }) => {
  const teachers = Array.from(new Set(creations.map(c => c.teacherName)));
  
  const statsByTeacher = teachers.map(name => {
    const teacherCreations = creations.filter(c => c.teacherName === name);
    return {
      name,
      total: teacherCreations.length,
      plans: teacherCreations.filter(c => c.contentType === ContentType.SESSION_PLAN).length,
      notes: teacherCreations.filter(c => c.contentType === ContentType.SESSION_NOTES).length,
      papers: teacherCreations.filter(c => c.contentType === ContentType.QUESTION_PAPER).length,
    };
  });

  const totals = {
    plans: creations.filter(c => c.contentType === ContentType.SESSION_PLAN).length,
    notes: creations.filter(c => c.contentType === ContentType.SESSION_NOTES).length,
    papers: creations.filter(c => c.contentType === ContentType.QUESTION_PAPER).length,
    studentViews: views.length
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Session Plans', value: totals.plans, color: 'bg-purple-600' },
          { label: 'Session Notes', value: totals.notes, color: 'bg-green-600' },
          { label: 'Question Papers', value: totals.papers, color: 'bg-blue-600' },
          { label: 'Student Views', value: totals.studentViews, color: 'bg-orange-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{stat.label}</p>
            <p className={`text-4xl font-black text-slate-900`}>{stat.value}</p>
            <div className={`h-1 w-8 rounded-full mt-3 ${stat.color}`}></div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[32px] border border-slate-200 shadow-xl overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-xl font-bold text-slate-800">Teacher Performance Tracking</h3>
          <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
            {teachers.length} Active Teachers
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Teacher Name</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Plans</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Notes</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Papers</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Total Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {statsByTeacher.map((t, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-5 font-bold text-slate-700">{t.name}</td>
                  <td className="px-8 py-5 text-center text-slate-500 font-medium">{t.plans}</td>
                  <td className="px-8 py-5 text-center text-slate-500 font-medium">{t.notes}</td>
                  <td className="px-8 py-5 text-center text-slate-500 font-medium">{t.papers}</td>
                  <td className="px-8 py-5 text-right">
                    <span className="bg-slate-100 px-3 py-1 rounded-lg font-black text-slate-900 text-sm">
                      {t.total}
                    </span>
                  </td>
                </tr>
              ))}
              {statsByTeacher.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-slate-400 italic">No usage data logged yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
