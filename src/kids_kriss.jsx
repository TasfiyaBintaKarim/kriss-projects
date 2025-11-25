import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Mic, Shirt, AlertTriangle, CheckCircle, XCircle, ArrowLeft, 
  History, Settings, Search, Plus, Minus, AlertOctagon, 
  Sparkles, MessageSquare, Copy, Loader2, LayoutGrid, 
  BarChart3, PieChart, Save, ChevronRight, Menu, Calendar, 
  LogOut, List, User, Lock, Bell, Volume2, RefreshCw, SearchCheck,
  Mail, Phone, Send
} from 'lucide-react';

// ==========================================
// 🛠️ MOCK DATA
// ==========================================

const INITIAL_STUDENTS = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1, 
  name: ['Aisha', 'Rafi', 'Sarah', 'Mike', 'Leo', 'Emma', 'Tom', 'Zoe', 'Ben', 'Mia', 'Sam', 'Lily', 'Noah', 'Ava', 'Lucas', 'Chloe', 'Jack', 'Ella', 'Henry', 'Grace'][i],
  totalShirts: 5, // Everyone starts with 5
  colors: { mon: true, wed: true, fri: true }, 
  parentContact: '555-010' + i,
  logs: [] 
}));

// Randomly reduce some shirts to simulate usage/loss for the demo
INITIAL_STUDENTS[2].totalShirts = 2; // Sarah
INITIAL_STUDENTS[7].totalShirts = 1; // Zoe

// ==========================================
// 🧠 API SIMULATION
// ==========================================

const api = {
  login: async (username, password) => {
    await new Promise(r => setTimeout(r, 1000));
    if (username === 'admin' && password === 'admin123') {
      return { user: { name: 'Tim', role: 'Manager' } };
    }
    throw new Error('Invalid Credentials');
  },
  notifyParent: async (studentName) => {
    await new Promise(r => setTimeout(r, 1500));
    return { success: true, msg: `Alert sent to ${studentName}'s parent.` };
  },
  processVoice: async (cmd, students) => {
    await new Promise(r => setTimeout(r, 1500));
    const lower = cmd.toLowerCase();
    if (lower.includes('missing')) return { text: "I've updated the inventory. 2 shirts marked missing.", action: 'UPDATE' };
    if (lower.includes('how many')) return { text: "Rafi currently has 5 shirts in stock.", action: 'INFO' };
    return { text: "I didn't quite catch that. Try 'Mark 1 lost' or 'Check stock'.", action: 'NONE' };
  }
};

// ==========================================
// ⚛️ CUSTOM HOOKS
// ==========================================

const useToast = () => {
  const [toasts, setToasts] = useState([]);
  
  const addToast = (msg, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  };

  return { toasts, addToast };
};

// ==========================================
// 💎 GLASS UI COMPONENTS
// ==========================================

const GlassCard = ({ children, className = "", onClick, level = 1 }) => {
  // Level 1 = Light glass, Level 2 = Heavy glass
  const bgOpacity = level === 1 ? 'bg-white/40' : 'bg-white/70';
  return (
    <div 
      onClick={onClick}
      className={`backdrop-blur-xl border border-white/40 shadow-xl rounded-3xl ${bgOpacity} ${onClick ? 'cursor-pointer hover:bg-white/50 hover:scale-[1.02] active:scale-95' : ''} transition-all duration-300 ${className}`}
    >
      {children}
    </div>
  );
};

const GlassInput = ({ icon: Icon, ...props }) => (
  <div className="relative group">
    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-indigo-800/50 group-focus-within:text-indigo-600 transition-colors">
      {Icon && <Icon size={20} />}
    </div>
    <input 
      {...props}
      className="w-full bg-white/30 backdrop-blur-md border border-white/40 rounded-xl py-4 pl-12 pr-4 text-indigo-950 placeholder:text-indigo-800/40 focus:outline-none focus:ring-2 focus:ring-white/50 focus:bg-white/50 transition-all shadow-inner"
    />
  </div>
);

const GlassButton = ({ children, onClick, variant = 'primary', className = "", size = 'md', disabled }) => {
  const variants = {
    primary: "bg-gradient-to-r from-indigo-500/80 to-purple-500/80 text-white hover:brightness-110 border-t border-white/20",
    danger: "bg-gradient-to-r from-rose-500/80 to-pink-500/80 text-white hover:brightness-110 border-t border-white/20",
    success: "bg-gradient-to-r from-emerald-500/80 to-teal-500/80 text-white hover:brightness-110 border-t border-white/20",
    ghost: "bg-white/20 text-indigo-900 hover:bg-white/40 border border-white/30",
  };
  const sizes = { sm: "p-2 text-sm", md: "px-6 py-3 font-bold", xl: "px-8 py-6 text-xl" };
  
  return (
    <button 
      disabled={disabled}
      onClick={onClick} 
      className={`rounded-xl backdrop-blur-md shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {disabled ? <Loader2 className="animate-spin mx-auto"/> : children}
    </button>
  );
};

// ==========================================
// 📄 VIEWS
// ==========================================

// 🔐 LOGIN (Floating Glass Card Style)
const LoginView = ({ onLogin }) => {
  const [creds, setCreds] = useState({ u: '', p: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try { await onLogin(creds.u, creds.p); } 
    catch (e) { alert(e.message); setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Abstract Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400"></div>
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
      <div className="absolute top-0 -right-4 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>

      {/* Glass Card */}
      <GlassCard className="w-full max-w-md p-8 md:p-12 relative z-10" level={2}>
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-white/40 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-inner backdrop-blur-md border border-white/50">
            <Shirt size={40} className="text-indigo-700 drop-shadow-sm" />
          </div>
          <h1 className="text-4xl font-black text-indigo-950 tracking-tight mb-2">Welcome Back</h1>
          <p className="text-indigo-900/60 font-medium">Inventory Management System</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <GlassInput 
            icon={User} 
            placeholder="Username (admin)" 
            value={creds.u} 
            onChange={e => setCreds({...creds, u: e.target.value})} 
          />
          <GlassInput 
            icon={Lock} 
            type="password" 
            placeholder="Password (admin123)" 
            value={creds.p} 
            onChange={e => setCreds({...creds, p: e.target.value})} 
          />
          <div className="pt-4">
            <GlassButton className="w-full shadow-indigo-500/30" disabled={loading}>
              Sign In
            </GlassButton>
          </div>
        </form>
        <div className="mt-8 text-center text-indigo-900/40 text-sm font-medium">
          Forgot Password? • Help Center
        </div>
      </GlassCard>
    </div>
  );
};

// 📊 DASHBOARD
const Dashboard = ({ students, onNavigate }) => {
  const [search, setSearch] = useState('');
  
  const lowStockCount = students.filter(s => s.totalShirts < 3).length;
  const filtered = students.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h1 className="text-4xl font-black text-white drop-shadow-sm mb-2">Dashboard</h1>
          <p className="text-indigo-100 font-medium">Overview of Class Inventory</p>
        </div>
        
        <div className="w-full md:w-96">
          <GlassInput 
            icon={Search} 
            placeholder="Search students..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="p-6 flex items-center gap-4" level={2}>
          <div className="w-14 h-14 rounded-2xl bg-blue-500/20 flex items-center justify-center text-blue-700">
            <Shirt size={28} />
          </div>
          <div>
            <div className="text-3xl font-black text-indigo-950">{students.reduce((a,b)=>a+b.totalShirts,0)}</div>
            <div className="text-indigo-900/50 font-bold text-xs uppercase">Total Shirts</div>
          </div>
        </GlassCard>

        <GlassCard className="p-6 flex items-center gap-4" level={2}>
          <div className="w-14 h-14 rounded-2xl bg-rose-500/20 flex items-center justify-center text-rose-700">
            <AlertTriangle size={28} />
          </div>
          <div>
            <div className="text-3xl font-black text-indigo-950">{lowStockCount}</div>
            <div className="text-rose-700/70 font-bold text-xs uppercase">Low Stock Alerts</div>
          </div>
        </GlassCard>

        <GlassCard className="p-6 flex items-center gap-4" level={2}>
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-700">
            <CheckCircle size={28} />
          </div>
          <div>
            <div className="text-3xl font-black text-indigo-950">98%</div>
            <div className="text-emerald-700/70 font-bold text-xs uppercase">Washing Compliance</div>
          </div>
        </GlassCard>
      </div>

      {/* Floating Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pb-24">
        {filtered.map(s => (
          <GlassCard key={s.id} onClick={() => onNavigate(s)} className="p-6 text-center relative group">
             {/* Low Stock Glow */}
             {s.totalShirts < 3 && (
               <div className="absolute inset-0 bg-rose-500/10 rounded-3xl animate-pulse pointer-events-none"/>
             )}
             
             <div className="relative mb-4 inline-block">
               <div className="w-20 h-20 rounded-full bg-gradient-to-br from-white/60 to-white/20 flex items-center justify-center text-3xl shadow-lg border border-white/50">
                 🎓
               </div>
               {s.totalShirts < 3 && (
                 <div className="absolute -top-1 -right-1 w-8 h-8 bg-rose-500 text-white rounded-full flex items-center justify-center shadow-lg animate-bounce">
                   !
                 </div>
               )}
             </div>
             
             <h3 className="text-xl font-black text-indigo-950">{s.name}</h3>
             <div className="mt-2 mb-4">
               <span className={`text-4xl font-black ${s.totalShirts < 3 ? 'text-rose-600' : 'text-indigo-900'}`}>
                 {s.totalShirts}
               </span>
               <span className="block text-xs font-bold text-indigo-900/40 uppercase">Shirts</span>
             </div>

             <div className="flex justify-center gap-2">
               <div className={`w-3 h-3 rounded-full ${s.colors.mon ? 'bg-blue-400' : 'bg-gray-300'}`}/>
               <div className={`w-3 h-3 rounded-full ${s.colors.wed ? 'bg-green-400' : 'bg-gray-300'}`}/>
               <div className={`w-3 h-3 rounded-full ${s.colors.fri ? 'bg-red-400' : 'bg-gray-300'}`}/>
             </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
};

// 👤 STUDENT DETAIL (Action Center)
const StudentDetail = ({ student, onBack, onUpdate, onNotify }) => {
  if(!student) return null;
  return (
    <div className="animate-in slide-in-from-right pb-24">
      <button onClick={onBack} className="flex items-center text-white/80 hover:text-white font-bold mb-8 transition-colors">
        <ArrowLeft className="mr-2"/> Back to Dashboard
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Profile */}
        <div className="lg:col-span-4 space-y-6">
          <GlassCard className="p-8 text-center relative overflow-hidden" level={2}>
             {/* Decorative BG */}
             <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-indigo-500/20 to-transparent"/>
             
             <div className="w-32 h-32 mx-auto bg-white/60 backdrop-blur-xl rounded-full flex items-center justify-center text-6xl shadow-2xl border-4 border-white/50 relative z-10 mb-6">
               🎓
             </div>
             
             <h1 className="text-4xl font-black text-indigo-950">{student.name}</h1>
             <p className="text-indigo-900/50 font-medium mb-8">ID: #{student.id.toString().padStart(4,'0')}</p>

             <div className="p-4 bg-white/30 rounded-2xl border border-white/40 mb-6">
               <div className="text-xs font-bold text-indigo-900/50 uppercase mb-1">Inventory Level</div>
               <div className={`text-6xl font-black ${student.totalShirts < 3 ? 'text-rose-600' : 'text-indigo-900'}`}>
                 {student.totalShirts}
               </div>
             </div>

             {/* NOTIFY PARENT ACTION */}
             <GlassButton 
                variant="danger" 
                className="w-full flex items-center justify-center gap-2"
                onClick={() => onNotify(student.name)}
                disabled={student.totalShirts >= 3}
             >
               <Mail size={20} />
               {student.totalShirts < 3 ? 'Notify Parent (Low Stock)' : 'Stock Levels OK'}
             </GlassButton>
          </GlassCard>

          <GlassCard className="p-6" level={1}>
            <h3 className="font-bold text-indigo-900 mb-4">History Log</h3>
            <div className="space-y-3">
              {student.logs.length === 0 ? <div className="text-indigo-900/40 text-sm italic">No recent activity</div> : 
               student.logs.map((l,i) => (
                 <div key={i} className="flex justify-between text-sm p-2 bg-white/30 rounded-lg">
                   <span className="font-bold text-indigo-900">{l.action}</span>
                   <span className="opacity-50">{l.time}</span>
                 </div>
               ))
              }
            </div>
          </GlassCard>
        </div>

        {/* Right Actions */}
        <div className="lg:col-span-8">
          <h2 className="text-2xl font-black text-white mb-6 drop-shadow-sm">Quick Actions</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <GlassCard 
              onClick={() => onUpdate(student.id, 1, 'Added New Shirt')}
              className="p-6 flex items-center gap-4 group hover:bg-emerald-500/20"
            >
              <div className="w-16 h-16 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Plus size={32}/>
              </div>
              <div>
                <h3 className="text-xl font-bold text-indigo-950">Add Stock</h3>
                <p className="text-indigo-900/50 text-sm">Register new shirt</p>
              </div>
            </GlassCard>

            <GlassCard 
              onClick={() => onUpdate(student.id, -1, 'Marked Lost')}
              className="p-6 flex items-center gap-4 group hover:bg-rose-500/20"
            >
              <div className="w-16 h-16 rounded-2xl bg-rose-500 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <SearchCheck size={32}/>
              </div>
              <div>
                <h3 className="text-xl font-bold text-indigo-950">Mark Lost</h3>
                <p className="text-indigo-900/50 text-sm">Reduce inventory count</p>
              </div>
            </GlassCard>

            <GlassCard 
              onClick={() => onUpdate(student.id, 1, 'Found Shirt')}
              className="p-6 flex items-center gap-4 group hover:bg-blue-500/20"
            >
              <div className="w-16 h-16 rounded-2xl bg-blue-500 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <CheckCircle size={32}/>
              </div>
              <div>
                <h3 className="text-xl font-bold text-indigo-950">Mark Found</h3>
                <p className="text-indigo-900/50 text-sm">Recovered item</p>
              </div>
            </GlassCard>

            <GlassCard 
              onClick={() => onUpdate(student.id, 1, 'Laundry Return')}
              className="p-6 flex items-center gap-4 group hover:bg-purple-500/20"
            >
              <div className="w-16 h-16 rounded-2xl bg-purple-500 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <RefreshCw size={32}/>
              </div>
              <div>
                <h3 className="text-xl font-bold text-indigo-950">Laundry Return</h3>
                <p className="text-indigo-900/50 text-sm">Clean shirt returned</p>
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
};

// 🤖 VOICE AGENT OVERLAY
const VoiceAgent = ({ onClose, onCommand }) => {
  const [listening, setListening] = useState(true);
  const [transcript, setTranscript] = useState("Listening...");
  const [response, setResponse] = useState(null);

  useEffect(() => {
    // Simulating voice interaction
    const timer = setTimeout(async () => {
      setListening(false);
      setTranscript("2 shirts missing for Sarah");
      const res = await api.processVoice("missing", []);
      setResponse(res.text);
      onCommand(res.action);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/50 animate-in zoom-in">
        <div className="p-8 text-center">
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-xl shadow-indigo-500/30 mb-6 relative">
             {listening && (
               <>
                 <div className="absolute inset-0 bg-indigo-500 rounded-full animate-ping opacity-20"/>
                 <div className="absolute inset-[-12px] bg-purple-500 rounded-full animate-pulse opacity-10"/>
               </>
             )}
             <Mic size={40} className="text-white relative z-10"/>
          </div>
          
          <h2 className="text-2xl font-black text-indigo-950 mb-2">AI Assistant</h2>
          <p className="text-lg font-medium text-indigo-600 min-h-[3rem]">
            {response || `"${transcript}"`}
          </p>

          <div className="mt-8 flex justify-center">
            <button onClick={onClose} className="px-6 py-2 rounded-full bg-slate-200 hover:bg-slate-300 font-bold text-slate-600 transition-colors">
              Close Agent
            </button>
          </div>
        </div>
        <div className="bg-indigo-50/50 p-4 text-center text-xs font-bold text-indigo-900/30 uppercase tracking-widest border-t border-white/50">
          Powered by VoiceFlow
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 🚀 MAIN APP
// ==========================================

export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('DASHBOARD'); // DASHBOARD, DETAIL
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [selectedId, setSelectedId] = useState(null);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const { toasts, addToast } = useToast();

  const handleLogin = async (u, p) => {
    const res = await api.login(u, p);
    setUser(res.user);
  };

  const handleInventoryUpdate = (id, change, reason) => {
    setStudents(prev => prev.map(s => {
      if (s.id === id) {
        const newTotal = Math.max(0, s.totalShirts + change);
        return {
          ...s, 
          totalShirts: newTotal,
          logs: [{ action: reason, time: new Date().toLocaleTimeString() }, ...s.logs]
        };
      }
      return s;
    }));
    addToast(`Updated: ${reason}`, 'success');
  };

  const handleNotify = async (name) => {
    const res = await api.notifyParent(name);
    addToast(res.msg, 'success');
  };

  const activeStudent = students.find(s => s.id === selectedId);

  if (!user) {
    return <LoginView onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen relative bg-slate-100 font-sans text-slate-800 overflow-hidden selection:bg-indigo-200">
      {/* Global Animated Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-400 via-purple-300 to-pink-300 opacity-80"></div>
        <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
      </div>

      {/* Toast Container */}
      <div className="fixed top-6 right-6 z-[100] space-y-2 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className="bg-slate-800/90 backdrop-blur-md text-white px-6 py-3 rounded-xl shadow-2xl font-bold animate-in slide-in-from-right">
            {t.msg}
          </div>
        ))}
      </div>

      {/* Sidebar (Floating Glass) */}
      <div className="hidden md:flex flex-col fixed left-6 top-6 bottom-6 w-24 z-40">
        <GlassCard className="h-full flex flex-col items-center py-8 gap-8" level={2}>
          <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/40">
            <Shirt size={24} />
          </div>
          <nav className="flex-1 flex flex-col gap-6 w-full px-2">
             {[LayoutGrid, BarChart3, Bell, Settings].map((Icon, i) => (
               <button key={i} onClick={() => { setView('DASHBOARD'); setSelectedId(null); }} className="w-full aspect-square rounded-xl flex items-center justify-center text-indigo-900/60 hover:bg-white/40 hover:text-indigo-900 hover:shadow-inner transition-all">
                 <Icon size={24} />
               </button>
             ))}
          </nav>
          <button onClick={() => setUser(null)} className="w-12 h-12 rounded-xl flex items-center justify-center text-rose-600 hover:bg-rose-50">
            <LogOut size={24} />
          </button>
        </GlassCard>
      </div>

      {/* Main Content */}
      <main className="relative z-10 md:pl-36 p-6 md:p-8 h-screen overflow-y-auto">
        {view === 'DASHBOARD' && !selectedId && (
          <Dashboard 
            students={students} 
            onNavigate={(s) => { setSelectedId(s.id); setView('DETAIL'); }}
          />
        )}
        {view === 'DETAIL' && selectedId && (
          <StudentDetail 
            student={activeStudent} 
            onBack={() => { setSelectedId(null); setView('DASHBOARD'); }}
            onUpdate={handleInventoryUpdate}
            onNotify={handleNotify}
          />
        )}
      </main>

      {/* Floating Action Button (Voice Agent) */}
      <button 
        onClick={() => setVoiceOpen(true)}
        className="fixed bottom-8 right-8 z-40 w-20 h-20 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full shadow-2xl shadow-indigo-900/40 flex items-center justify-center text-white hover:scale-110 transition-transform group"
      >
        <div className="absolute inset-0 bg-white rounded-full opacity-0 group-hover:animate-ping"></div>
        <Mic size={32} />
      </button>

      {voiceOpen && (
        <VoiceAgent 
          onClose={() => setVoiceOpen(false)} 
          onCommand={(action) => {
            if(action === 'UPDATE') handleInventoryUpdate(3, -2, 'Voice Update'); // Demo logic
          }} 
        />
      )}
    </div>
  );
}
