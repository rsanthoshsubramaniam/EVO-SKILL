import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  Target, 
  Map, 
  MessageSquare, 
  User, 
  ChevronRight, 
  Sparkles, 
  Brain, 
  Shield, 
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Award,
  Search,
  Loader2,
  Send,
  FileText,
  Upload,
  Briefcase,
  MapPin,
  ExternalLink,
  Globe,
  Settings,
  Moon,
  Sun,
  Monitor,
  LogOut
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';
import { analyzeProfile, generateRoadmap, fetchAITrends, chatWithCopilot, parseResume } from './services/geminiService';

// --- Types ---

interface Trend {
  id: number;
  skill_name: string;
  demand_pct: number;
  growth_rate: number;
  category: string;
  forecast: string;
}

interface ProfileAnalysis {
  currentSkills: string[];
  missingSkills: string[];
  strengthAreas: string[];
  futureProofScore: number;
  insights: string;
}

interface RoadmapItem {
  month: number;
  focus: string;
  milestones: string[];
  projects: string[];
}

interface Roadmap {
  roadmap: RoadmapItem[];
  certifications: string[];
  resources: string[];
}

// --- Components ---

const Navbar = ({ setView, userName, onLogout }: { setView: (v: string) => void, userName: string, onLogout: () => void }) => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-black/50 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between relative">
        {/* Left side spacer to maintain balance */}
        <div className="w-24 md:w-32 hidden md:block"></div>

        {/* Centered Application Name */}
        <div 
          className="md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 flex items-center gap-3 cursor-pointer" 
          onClick={() => userName ? setView('home') : setView('login')}
        >
          <img 
            src="https://ais-pre-vl5emozaqkewtsbgcv6ge3-307752615279.asia-east1.run.app/logo.png" 
            alt="EVOSKILL Logo" 
            className="w-10 h-10 rounded-xl object-cover shadow-lg shadow-indigo-500/20"
            onError={(e) => {
              // Fallback if image not found
              e.currentTarget.src = 'https://picsum.photos/seed/evoskill/100/100';
            }}
          />
          <span className="font-black text-2xl tracking-tighter uppercase italic">
            EVO<span className="text-indigo-400">SKILL</span>
          </span>
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-4">
          {userName && (
            <>
              <button 
                onClick={() => setView('settings')}
                className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/70 hover:text-white"
                title="Settings"
              >
                <Settings className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10">
                <User className="w-4 h-4 text-indigo-400" />
                <span className="text-sm font-medium">{userName}</span>
              </div>
              <button 
                onClick={onLogout}
                className="p-2 hover:bg-rose-500/10 rounded-full transition-colors text-rose-400"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

const SettingsPage = ({ theme, setTheme }: { theme: string, setTheme: (t: string) => void }) => {
  return (
    <div className="pt-32 max-w-4xl mx-auto px-4">
      <div className="mb-12">
        <h2 className="text-4xl font-bold mb-4">Settings</h2>
        <p className="text-white/50">Customize your EVOSKILL experience and manage your preferences.</p>
      </div>

      <div className="grid gap-8">
        <section className="glass-card p-8">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            Appearance
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { id: 'light', name: 'Light', icon: Sun },
              { id: 'dark', name: 'Dark', icon: Moon },
              { id: 'default', name: 'System', icon: Monitor },
            ].map((mode) => (
              <button
                key={mode.id}
                onClick={() => setTheme(mode.id)}
                className={cn(
                  "flex flex-col items-center gap-4 p-6 rounded-2xl border transition-all",
                  theme === mode.id 
                    ? "bg-indigo-600/20 border-indigo-500 text-white" 
                    : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:border-white/20"
                )}
              >
                <mode.icon className="w-8 h-8" />
                <span className="font-bold">{mode.name}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="glass-card p-8">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Shield className="w-5 h-5 text-indigo-400" />
            Privacy & Security
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
              <div>
                <p className="font-bold">Incognito Mode</p>
                <p className="text-xs text-white/40">Don't save my career analysis history locally.</p>
              </div>
              <div className="w-12 h-6 bg-white/10 rounded-full relative cursor-pointer">
                <div className="absolute left-1 top-1 w-4 h-4 bg-white/20 rounded-full" />
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
              <div>
                <p className="font-bold">Data Export</p>
                <p className="text-xs text-white/40">Download all your career roadmaps as JSON.</p>
              </div>
              <button className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold transition-colors">Export</button>
            </div>
          </div>
        </section>

        <section className="glass-card p-8">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Globe className="w-5 h-5 text-indigo-400" />
            Notifications
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
              <div>
                <p className="font-bold">Market Alerts</p>
                <p className="text-xs text-white/40">Notify me when new skills trend in my industry.</p>
              </div>
              <div className="w-12 h-6 bg-indigo-600 rounded-full relative cursor-pointer">
                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

const Hero = ({ setView, userName }: { setView: (v: string) => void, userName: string }) => {
  return (
    <section className="pt-32 pb-20 px-4 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-indigo-600/10 blur-[120px] rounded-full -z-10" />
      <div className="max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-6">
            "The best way to predict the future is to create it."
          </span>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-tight">
            {userName ? `Welcome back, ${userName}` : "Evolve Your Career with"} <br />
            <span className="text-gradient">EVOSKILL Intelligence</span>
          </h1>
          <p className="text-lg text-white/60 mb-10 max-w-2xl mx-auto leading-relaxed">
            EVOSKILL analyzes global market trends to predict industrial evolution, detects your skill gaps, and generates personalized roadmaps to keep you ahead of the curve.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {!userName && (
              <button 
                onClick={() => setView('login')}
                className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white font-bold rounded-full hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
              >
                Sign In to Start <ChevronRight className="w-4 h-4" />
              </button>
            )}
            <button 
              onClick={() => setView('analyzer')}
              className="w-full sm:w-auto px-8 py-4 bg-white text-black font-bold rounded-full hover:bg-white/90 transition-all flex items-center justify-center gap-2"
            >
              Analyze My Profile <ChevronRight className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setView('marketInsight')}
              className="w-full sm:w-auto px-8 py-4 glass border-white/10 text-white font-bold rounded-full hover:bg-white/5 transition-all"
            >
              View Market Trends
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const StatCard = ({ title, value, icon: Icon, trend }: { title: string, value: string, icon: any, trend?: string }) => (
  <div className="glass-card p-6 flex flex-col gap-4">
    <div className="flex items-center justify-between">
      <div className="p-2 bg-indigo-500/10 rounded-lg">
        <Icon className="w-5 h-5 text-indigo-400" />
      </div>
      {trend && (
        <span className={cn("text-xs font-bold px-2 py-1 rounded-full", trend.startsWith('+') ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400")}>
          {trend}
        </span>
      )}
    </div>
    <div>
      <p className="text-sm text-white/50 font-medium">{title}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  </div>
);

const ServiceCard = ({ title, description, icon: Icon, onClick, color }: { title: string, description: string, icon: any, onClick: () => void, color: string }) => (
  <button 
    onClick={onClick}
    className="glass-card p-8 text-left group hover:border-indigo-500/50 transition-all relative overflow-hidden"
  >
    <div className={cn("absolute top-0 right-0 w-32 h-32 blur-[80px] -z-10 opacity-20", color)} />
    <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center mb-6 group-hover:bg-indigo-600 transition-all">
      <Icon className="w-6 h-6 text-white" />
    </div>
    <h3 className="text-xl font-bold mb-2 group-hover:text-indigo-400 transition-colors">{title}</h3>
    <p className="text-sm text-white/50 leading-relaxed">{description}</p>
    <div className="mt-6 flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all translate-x-[-10px] group-hover:translate-x-0">
      Launch Service <ChevronRight className="w-3 h-3" />
    </div>
  </button>
);

const TrendsTable = ({ trends, onRefresh }: { trends: Trend[], onRefresh: () => void }) => {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await onRefresh();
    setRefreshing(false);
  };

  return (
    <div className="glass-card overflow-hidden">
      <div className="p-6 border-b border-white/10 flex items-center justify-between">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-400" />
          Market Skill Trends
        </h3>
        <button 
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-400 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
        >
          {refreshing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
          Refresh AI Data
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-white/5 text-xs font-bold uppercase tracking-wider text-white/40">
            <tr>
              <th className="px-6 py-4">Skill</th>
              <th className="px-6 py-4">Demand %</th>
              <th className="px-6 py-4">Growth</th>
              <th className="px-6 py-4">Forecast</th>
              <th className="px-6 py-4">Category</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {trends.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-white/30 italic">
                  No data available. Click "Refresh AI Data" to fetch real-time trends.
                </td>
              </tr>
            ) : (
              trends.map((trend) => (
                <tr key={trend.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4 font-medium">{trend.skill_name}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500" style={{ width: `${trend.demand_pct}%` }} />
                      </div>
                      <span className="text-sm">{trend.demand_pct}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-emerald-400 text-sm font-bold">+{trend.growth_rate}%</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-1 rounded-md text-[10px] font-bold uppercase",
                      trend.forecast === 'Rising' ? "bg-indigo-500/20 text-indigo-400" : "bg-white/10 text-white/60"
                    )}>
                      {trend.forecast}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-white/60">{trend.category}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ScoreDisplay = ({ score }: { score: number }) => {
  const data = [
    { name: 'Score', value: score },
    { name: 'Remaining', value: 100 - score },
  ];
  const COLORS = ['#6366f1', '#1e1b4b'];

  return (
    <div className="glass-card p-8 flex flex-col items-center justify-center relative">
      <h3 className="text-sm font-bold text-white/40 uppercase tracking-widest mb-6">Future-Proof Index</h3>
      <div className="w-48 h-48 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
              startAngle={90}
              endAngle={450}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-black">{score}</span>
          <span className="text-[10px] text-white/40 font-bold uppercase">Score</span>
        </div>
      </div>
      <p className="mt-6 text-center text-sm text-white/60 leading-relaxed">
        Your skills are <span className="text-white font-bold">{score}%</span> aligned with the 2027 market trajectory.
      </p>
    </div>
  );
};

const RoadmapTimeline = ({ roadmap }: { roadmap: RoadmapItem[] }) => (
  <div className="space-y-8">
    {roadmap.map((item, idx) => (
      <div key={idx} className="relative pl-12">
        {idx !== roadmap.length - 1 && (
          <div className="absolute left-[19px] top-8 bottom-0 w-0.5 bg-indigo-500/20" />
        )}
        <div className="absolute left-0 top-0 w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center border-4 border-black z-10">
          <span className="text-xs font-bold">{item.month}</span>
        </div>
        <div className="glass-card p-6">
          <h4 className="font-bold text-lg mb-4 text-indigo-400">Month {item.month}: {item.focus}</h4>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h5 className="text-xs font-bold text-white/40 uppercase mb-3">Key Milestones</h5>
              <ul className="space-y-2">
                {item.milestones.map((m, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-white/70">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5" />
                    {m}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h5 className="text-xs font-bold text-white/40 uppercase mb-3">Project Ideas</h5>
              <ul className="space-y-2">
                {item.projects.map((p, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-white/70">
                    <Award className="w-4 h-4 text-indigo-400 shrink-0" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    ))}
  </div>
);

const CopilotChat = ({ userName }: { userName: string }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([
    { role: 'ai', text: `Hello ${userName || 'there'}! I'm your AI Services assistant. How can I help you navigate your career evolution today?` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const text = await chatWithCopilot(userMsg);
      setMessages(prev => [...prev, { role: 'ai', text: text || "I'm sorry, I couldn't process that." }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'ai', text: "An error occurred while connecting to the AI." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card flex flex-col h-[600px]">
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center">
          <Brain className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="font-bold">AI Services</h3>
          <p className="text-[10px] text-emerald-400 font-bold uppercase">Online • Expert Mentor</p>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((m, i) => (
          <div key={i} className={cn("flex", m.role === 'user' ? "justify-end" : "justify-start")}>
            <div className={cn(
              "max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed",
              m.role === 'user' ? "bg-indigo-600 text-white rounded-tr-none" : "glass border-white/10 text-white/80 rounded-tl-none"
            )}>
              <ReactMarkdown>{m.text}</ReactMarkdown>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="glass border-white/10 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
              <span className="text-xs text-white/40">Thinking...</span>
            </div>
          </div>
        )}
      </div>
      <div className="p-4 border-t border-white/10 flex gap-2">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask about interview tips, resume help..." 
          className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        />
        <button 
          onClick={handleSend}
          disabled={loading}
          className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center hover:bg-indigo-700 transition-colors disabled:opacity-50"
        >
          <Send className="w-4 h-4 text-white" />
        </button>
      </div>
    </div>
  );
};

const BackButton = ({ setView }: { setView: (v: string) => void }) => (
  <button 
    onClick={() => setView('home')}
    className="flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-8 group"
  >
    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-indigo-600 transition-all">
      <ChevronRight className="w-4 h-4 rotate-180" />
    </div>
    <span className="text-sm font-bold">Back to Home</span>
  </button>
);

const LoginPage = ({ setView, onLogin }: { setView: (v: string) => void, onLogin: (name: string) => void }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    // Mock login
    setTimeout(() => {
      setLoading(false);
      onLogin(name);
      setView('home');
    }, 1000);
  };

  return (
    <div className="pt-32 flex items-center justify-center min-h-[80vh] px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 md:p-12 max-w-md w-full relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-600 to-violet-600" />
        
        <div className="text-center mb-10">
          <img 
            src="https://ais-pre-vl5emozaqkewtsbgcv6ge3-307752615279.asia-east1.run.app/logo.png" 
            alt="EVOSKILL Logo" 
            className="w-24 h-24 rounded-3xl mx-auto mb-6 shadow-2xl shadow-indigo-500/40 object-cover"
            onError={(e) => {
              e.currentTarget.src = 'https://picsum.photos/seed/evoskill/200/200';
            }}
          />
          <h2 className="text-4xl font-black mb-2 tracking-tighter uppercase italic">Join EVOSKILL</h2>
          <p className="text-white/50 text-sm">Enter your details to start your career evolution.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-white/40 uppercase tracking-wider">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input 
                type="text" 
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-white/40 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-white/40 uppercase tracking-wider">Password</label>
            <div className="relative">
              <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Start My Evolution"}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [userName, setUserName] = useState('');
  const [view, setView] = useState('login');
  const [theme, setTheme] = useState('dark');
  const [trends, setTrends] = useState<Trend[]>([]);
  const [profileText, setProfileText] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [analysis, setAnalysis] = useState<ProfileAnalysis | null>(null);
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchTrends();
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    
    if (theme === 'default') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  const fetchTrends = async () => {
    const res = await fetch('/api/trends');
    const data = await res.json();
    setTrends(data);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const text = await file.text();
      const parsed = await parseResume(text);
      setProfileText(parsed.profile + "\n\nSkills: " + parsed.skills.join(", "));
      setTargetRole(parsed.suggestedRole);
    } catch (err) {
      console.error("Failed to parse resume:", err);
    } finally {
      setUploading(false);
    }
  };

  const handleRefreshTrends = async () => {
    try {
      const aiTrends = await fetchAITrends();
      setTrends(aiTrends);
      // Persist to backend
      await fetch('/api/trends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(aiTrends)
      });
    } catch (err) {
      console.error("Failed to refresh trends:", err);
    }
  };

  const handleAnalyze = async () => {
    if (!profileText || !targetRole) return;
    setLoading(true);
    try {
      const analysisData = await analyzeProfile(profileText, targetRole);
      setAnalysis(analysisData);

      const roadmapData = await generateRoadmap(analysisData.missingSkills, targetRole, 6);
      setRoadmap(roadmapData);
      setView('roadmap'); // Automatically switch to roadmap after analysis
    } catch (err) {
      console.error("Analysis failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={cn(
      "min-h-screen selection:bg-indigo-500/30 transition-colors duration-300",
      theme === 'light' ? "bg-slate-50 text-slate-900" : "gradient-bg text-white"
    )}>
      <Navbar 
        setView={setView} 
        userName={userName} 
        onLogout={() => {
          setUserName('');
          setView('login');
        }} 
      />
      
      <main className="max-w-7xl mx-auto px-4 pb-20">
        <AnimatePresence mode="wait">
          {userName && view === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Hero setView={setView} userName={userName} />
              <div className="grid md:grid-cols-3 gap-8 mb-20">
                <StatCard title="AI Market Coverage" value="Global" icon={Brain} />
                <StatCard title="Prediction Accuracy" value="94.2%" icon={Shield} />
                <StatCard title="Career Paths Mapped" value="500+" icon={Map} />
              </div>

              <div className="mb-20">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-3xl font-bold">Explore AI Services</h2>
                  <p className="text-white/40 text-sm hidden md:block">Select a specialized tool to begin your evolution</p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <ServiceCard 
                    title="Market Trends" 
                    description="Real-time analysis of global skill demand and industrial shifts."
                    icon={TrendingUp}
                    onClick={() => setView('trends')}
                    color="bg-indigo-600"
                  />
                  <ServiceCard 
                    title="Skill Analyzer" 
                    description="Detect your gaps and calculate your future-proof score."
                    icon={Brain}
                    onClick={() => setView('analyzer')}
                    color="bg-violet-600"
                  />
                  <ServiceCard 
                    title="Career Roadmap" 
                    description="Personalized step-by-step learning paths for your target role."
                    icon={Map}
                    onClick={() => setView('roadmap')}
                    color="bg-emerald-600"
                  />
                  <ServiceCard 
                    title="AI Mentor" 
                    description="24/7 expert guidance for interviews and career strategy."
                    icon={MessageSquare}
                    onClick={() => setView('copilot')}
                    color="bg-rose-600"
                  />
                  <ServiceCard 
                    title="Job Finder" 
                    description="Discover real-world opportunities aligned with your evolution."
                    icon={Briefcase}
                    onClick={() => window.open('https://www.adzuna.in/browse/scientific-qa-jobs', '_blank')}
                    color="bg-amber-600"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {userName && view === 'trends' && (
            <motion.div
              key="trends"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="pt-32"
            >
              <BackButton setView={setView} />
              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <TrendsTable trends={trends} onRefresh={handleRefreshTrends} />
                </div>
                <div className="space-y-6">
                  <StatCard title="Active Job Postings" value="124,502" icon={Search} trend="+12%" />
                  <StatCard title="Avg. Salary Growth" value="$115k" icon={TrendingUp} trend="+8.4%" />
                  <div className="glass-card p-6">
                    <h3 className="font-bold mb-4 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-indigo-400" />
                      Demand Distribution
                    </h3>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={trends.slice(0, 6)}>
                          <defs>
                            <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <Area type="monotone" dataKey="demand_pct" stroke="#6366f1" fillOpacity={1} fill="url(#colorDemand)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {userName && view === 'analyzer' && (
            <motion.div
              key="analyzer"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="pt-32"
            >
              <BackButton setView={setView} />
              <div className="max-w-3xl mx-auto text-center mb-12">
                <h2 className="text-4xl font-bold mb-4">EVOSKILL Analyzer</h2>
                <p className="text-white/50">Upload your resume or paste your profile description to see where you stand.</p>
              </div>

              <div className="grid lg:grid-cols-2 gap-12">
                <div className="space-y-6">
                  <div className="glass-card p-8">
                    <div className="space-y-4">
                      <div className="p-6 border-2 border-dashed border-white/10 rounded-2xl hover:border-indigo-500/50 transition-all group relative">
                        <input 
                          type="file" 
                          accept=".txt,.md,.pdf,.doc,.docx"
                          onChange={handleFileUpload}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        <div className="flex flex-col items-center justify-center text-center gap-3">
                          <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center group-hover:bg-indigo-600 transition-all">
                            {uploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6 text-white/40 group-hover:text-white" />}
                          </div>
                          <div>
                            <p className="text-sm font-bold">Upload Resume</p>
                            <p className="text-xs text-white/30 mt-1">Automatically fetch details from your file</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 py-2">
                        <div className="h-px bg-white/10 flex-1" />
                        <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Or Manual Input</span>
                        <div className="h-px bg-white/10 flex-1" />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-white/40 uppercase mb-2 block">Target Role</label>
                        <input 
                          type="text" 
                          value={targetRole}
                          onChange={(e) => setTargetRole(e.target.value)}
                          placeholder="e.g. Senior Data Scientist"
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-white/40 uppercase mb-2 block">Resume / Profile Text</label>
                        <textarea 
                          rows={8}
                          value={profileText}
                          onChange={(e) => setProfileText(e.target.value)}
                          placeholder="I am a 2nd-year CSE student interested in Data Science..."
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none"
                        />
                      </div>
                      <button 
                        onClick={handleAnalyze}
                        disabled={loading || uploading}
                        className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Brain className="w-5 h-5" />}
                        Start AI Analysis
                      </button>
                    </div>
                  </div>

                  {analysis && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="glass-card p-8"
                    >
                      <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
                        <Shield className="w-5 h-5 text-indigo-400" />
                        Analysis Insights
                      </h3>
                      <div className="space-y-6">
                        <div>
                          <h4 className="text-xs font-bold text-white/40 uppercase mb-3">Strength Areas</h4>
                          <div className="flex flex-wrap gap-2">
                            {analysis.strengthAreas.map((s, i) => (
                              <span key={i} className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-bold rounded-full border border-emerald-500/20">{s}</span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white/40 uppercase mb-3">Critical Skill Gaps</h4>
                          <div className="flex flex-wrap gap-2">
                            {analysis.missingSkills.map((s, i) => (
                              <span key={i} className="px-3 py-1 bg-rose-500/10 text-rose-400 text-xs font-bold rounded-full border border-rose-500/20">{s}</span>
                            ))}
                          </div>
                        </div>
                        <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                          <p className="text-sm text-white/70 italic">"{analysis.insights}"</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>

                <div className="space-y-6">
                  {analysis ? (
                    <>
                      <ScoreDisplay score={analysis.futureProofScore} />
                      <div className="glass-card p-8">
                        <h3 className="font-bold mb-4 flex items-center gap-2">
                          <Target className="w-5 h-5 text-indigo-400" />
                          Career Trajectory
                        </h3>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-white/50">Market Alignment</span>
                            <span className="font-bold text-emerald-400">High</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-white/50">Automation Risk</span>
                            <span className="font-bold text-rose-400">Low</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-white/50">Salary Potential</span>
                            <span className="font-bold text-indigo-400">Top 15%</span>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="glass-card p-12 flex flex-col items-center justify-center text-center h-full">
                      <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6">
                        <Brain className="w-8 h-8 text-white/20" />
                      </div>
                      <h3 className="font-bold text-xl mb-2">Awaiting Input</h3>
                      <p className="text-sm text-white/40">Complete the analysis form to generate your Future-Proof Score and insights.</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {userName && view === 'roadmap' && (
            <motion.div
              key="roadmap"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="pt-32"
            >
              <BackButton setView={setView} />
              {!roadmap ? (
                <div className="glass-card p-20 text-center">
                  <h3 className="text-2xl font-bold mb-4">No Roadmap Generated</h3>
                  <p className="text-white/50 mb-8">Please run the Profile Analyzer first to generate your personalized roadmap.</p>
                  <button onClick={() => setView('analyzer')} className="px-8 py-4 bg-indigo-600 text-white rounded-full font-bold">Go to Analyzer</button>
                </div>
              ) : (
                <>
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <div>
                      <h2 className="text-4xl font-bold mb-4">Your Evolution Roadmap</h2>
                      <p className="text-white/50">A step-by-step guide to bridge your gaps and master the {targetRole} role.</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-[10px] text-white/40 font-bold uppercase">Estimated Timeline</p>
                        <p className="font-bold">6 Months</p>
                      </div>
                      <div className="w-px h-8 bg-white/10" />
                      <div className="text-right">
                        <p className="text-[10px] text-white/40 font-bold uppercase">Intensity</p>
                        <p className="font-bold text-indigo-400">Moderate</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid lg:grid-cols-3 gap-12">
                    <div className="lg:col-span-2">
                      <RoadmapTimeline roadmap={roadmap.roadmap} />
                    </div>
                    <div className="space-y-8">
                      <div className="glass-card p-8">
                        <h3 className="font-bold mb-6 flex items-center gap-2">
                          <Award className="w-5 h-5 text-indigo-400" />
                          Recommended Certs
                        </h3>
                        <div className="space-y-4">
                          {roadmap.certifications.map((cert, i) => (
                            <div key={i} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/10 group hover:border-indigo-500/50 transition-all cursor-pointer">
                              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                                <Shield className="w-4 h-4 text-indigo-400" />
                              </div>
                              <span className="text-sm font-medium group-hover:text-indigo-400 transition-colors">{cert}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="glass-card p-8">
                        <h3 className="font-bold mb-6 flex items-center gap-2">
                          <BookOpen className="w-5 h-5 text-indigo-400" />
                          Learning Resources
                        </h3>
                        <div className="space-y-4">
                          {roadmap.resources.map((res, i) => (
                            <div key={i} className="flex items-center justify-between text-sm group cursor-pointer">
                              <span className="text-white/60 group-hover:text-white transition-colors">{res}</span>
                              <ArrowUpRight className="w-4 h-4 text-white/20 group-hover:text-indigo-400 transition-all" />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {userName && view === 'copilot' && (
            <motion.div
              key="copilot"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="pt-32"
            >
              <BackButton setView={setView} />
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div>
                  <h2 className="text-4xl font-bold mb-6">Master Your Career with <br /><span className="text-gradient">AI Services</span></h2>
                  <p className="text-lg text-white/60 mb-8 leading-relaxed">
                    Need advice on your resume? Preparing for a high-stakes interview? Or just want to know which emerging tech to learn next? Our AI Services are always ready.
                  </p>
                  <div className="space-y-4">
                    {[
                      "Personalized interview simulations",
                      "Real-time resume optimization tips",
                      "Industry-specific networking advice",
                      "Salary negotiation strategies"
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full bg-indigo-500/20 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                        </div>
                        <span className="text-sm text-white/80">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <CopilotChat userName={userName} />
              </div>
            </motion.div>
          )}

          {userName && view === 'marketInsight' && (
            <motion.div
              key="marketInsight"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="pt-32"
            >
              <BackButton setView={setView} />
              <div className="glass-card p-12 max-w-4xl mx-auto">
                <h2 className="text-3xl font-bold mb-8 text-gradient">Indian Job Market Analysis</h2>
                <div className="prose prose-invert max-w-none space-y-6 text-white/80 leading-relaxed">
                  <p>
                    India is second in population and is a rapidly growing economy. It has a large and diverse job market, with over 1.3 billion residents, and offers a variety of job opportunities in a range of industries.
                  </p>
                  <p>
                    Many companies have cut jobs or put off hiring due to the COVID-19 pandemic. Well, some sectors, such as Technology, Banking, Healthcare, and e-commerce, have witnessed an increase in demand for workers.
                  </p>
                  
                  <h3 className="text-xl font-bold text-indigo-400 mt-8">Trends in Indian Job Market</h3>
                  <ol className="list-decimal pl-5 space-y-4">
                    <li><strong>Growth of the Technology and IT sector:</strong> The Technology and IT sector in India is one of the fastest-growing industries in the world, with many companies outsourcing work to Indian firms. This has resulted in a rise in the demand for skilled workers in areas like software development, data analysis, and digital marketing.</li>
                    <li><strong>Augmentation in Banking & Finance Industry:</strong> The industry has witnessed tremendous growth over the past few years. After the digital revolution in the country by PM Narendra Modi to make "Digital India", the growth of banking and finance elevated enormously. The industry is coming forward and adapting digital modes for serving their clients with services like Net Banking, Mobile banking, and more.</li>
                    <li><strong>Increase in demand for skilled workers:</strong> As the country's economy grows, so does the demand for skilled workers. It includes banking, finance, engineering, and healthcare.</li>
                    <li><strong>Rising gig economy:</strong> India's gig economy is on the rise, and More people are choosing to work as freelancers and contractors rather than full-time jobs. It is due to the growing availability of online platforms, apps, and tools that connect workers and clients.</li>
                    <li><strong>Growth of the service industry:</strong> There are increasing numbers of jobs in the areas of hospitality, travel, and tourism.</li>
                  </ol>

                  <h3 className="text-xl font-bold text-indigo-400 mt-8">Opportunities in Employment Market</h3>
                  <p>There are many opportunities emerging in the country, some of them are:</p>
                  <ol className="list-decimal pl-5 space-y-4">
                    <li><strong>Banking & Finance:</strong> Due to the digital revolution in the country, there are plenty of career opportunities in Banking and Finance sector. The implementation of Information Technology created job opportunities for more candidates. The industry is pushing its boundaries and offering services to other areas, states and overseas. It helped the industry scale the business and grab more customers. Due to this, many employees are needed to carry out multiple operations in the organization, creating jobs for individuals.</li>
                    <li><strong>IT and Technology Industry:</strong> India's technology and IT sector offer many job openings for skilled workers in software development, data analysis, and digital marketing. There are many opportunities for capable employees in areas like artificial intelligence, machine learning, and cloud computing.</li>
                  </ol>

                  <h3 className="text-xl font-bold text-indigo-400 mt-8">Service Industry</h3>
                  <p>India's service industry is expanding, and there are many job opportunities in hospitality, travel, and tourism. Various career opportunities exist in areas like customer service, retail, and marketing.</p>
                  <ol className="list-decimal pl-5 space-y-4">
                    <li><strong>Healthcare Sector:</strong> The healthcare sector is rapidly growing, creating numerous career options in the industry. The candidates can find job opportunities available in fields like nursing, medicine, and healthcare management.</li>
                    <li><strong>Entrepreneurship opportunities:</strong> India's expanding economy offers entrepreneurs many opportunities to create employment and start their own businesses. The number of unicorns in the country has been growing over the years and augmenting the country's economy.</li>
                  </ol>

                  <h3 className="text-xl font-bold text-indigo-400 mt-8">Challenges in Job Market</h3>
                  <ol className="list-decimal pl-5 space-y-4">
                    <li><strong>Low Job Security:</strong> Many jobs in India are considered to be low-security, meaning that they do not offer long-term job security.</li>
                    <li><strong>Low wages:</strong> The country has many jobs that pay low wages. This makes it hard for Indian workers to earn a decent living.</li>
                    <li><strong>Finding skilled Employees is Difficult:</strong> Indian companies often have difficulty finding skilled workers, especially in technology and engineering.</li>
                    <li><strong>Less Availability of Job Opportunities in Rural Area:</strong> There are few employment opportunities in rural India, making it difficult to find work for those who live in these areas.</li>
                  </ol>

                  <p className="mt-8 font-bold text-indigo-400">You can Also Checkout: Advancing Career Strategies in Mordern Job Market</p>

                  <h3 className="text-xl font-bold text-indigo-400 mt-8">Conclusion</h3>
                  <p>
                    India's job market is vast and varied, with many opportunities for job seekers from all industries. Banking, Finance, Technology and IT, and the healthcare sectors are all growing. The country's economy is expected to continue growing in the future, which should lead to an increase in job opportunities in various industries. Our Resume Builder tool helps you showcase your skills effectively. Start building your resume today.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'contact' && (
            <motion.div
              key="contact"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="pt-32 flex items-center justify-center min-h-[60vh]"
            >
              <div className="glass-card p-12 max-w-lg w-full text-center">
                <BackButton setView={setView} />
                <div className="w-20 h-20 bg-indigo-600/20 rounded-full flex items-center justify-center mx-auto mb-8">
                  <MessageSquare className="w-10 h-10 text-indigo-400" />
                </div>
                <h2 className="text-3xl font-bold mb-6">📞 Contact Information</h2>
                <div className="space-y-6 text-white/70">
                  <div>
                    <p className="text-indigo-400 font-bold text-lg">Workflow Wizards Team</p>
                    <p className="mt-1">Email: <a href="mailto:support@workflowwizards.com" className="text-white hover:underline">support@workflowwizards.com</a></p>
                  </div>
                  <div className="w-12 h-px bg-white/10 mx-auto" />
                  <div>
                    <p>Phone: <span className="text-white font-medium">7598866248</span></p>
                    <p className="mt-1">Website: <a href="https://www.workflowwizards.com" target="_blank" rel="noopener noreferrer" className="text-white hover:underline">www.workflowwizards.com</a></p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'privacy' && (
            <motion.div
              key="privacy"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="pt-32"
            >
              <BackButton setView={setView} />
              <div className="glass-card p-12 max-w-4xl mx-auto">
                <h2 className="text-3xl font-bold mb-8 text-gradient">Privacy Policy</h2>
                <div className="prose prose-invert max-w-none space-y-6 text-white/80 leading-relaxed">
                  <div className="p-6 bg-white/5 rounded-xl border border-white/10 mb-8">
                    <p className="text-sm"><strong>Effective Date:</strong> February 27, 2026</p>
                    <p className="text-sm"><strong>App Name:</strong> EVOSKILL</p>
                    <p className="text-sm"><strong>Company Name:</strong> Workflow Wizards Team</p>
                  </div>
                  
                  <p>
                    At EVOSKILL, we are committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information when you use our career intelligence platform.
                  </p>

                  <h3 className="text-xl font-bold text-indigo-400 mt-8">1. Information We Collect</h3>
                  <p>
                    We collect information that you provide directly to us, such as when you input your target role and profile text for analysis. This data is used solely to provide you with personalized career insights and roadmaps.
                  </p>

                  <h3 className="text-xl font-bold text-indigo-400 mt-8">2. How We Use Your Information</h3>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>To provide and maintain our AI Services.</li>
                    <li>To generate personalized career roadmaps and skill gap analyses.</li>
                    <li>To improve our predictive intelligence models.</li>
                    <li>To communicate with you regarding your career evolution.</li>
                  </ul>

                  <h3 className="text-xl font-bold text-indigo-400 mt-8">3. Data Security</h3>
                  <p>
                    We implement industry-standard security measures to protect your data. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.
                  </p>

                  <h3 className="text-xl font-bold text-indigo-400 mt-8">4. Third-Party Services</h3>
                  <p>
                    Our platform utilizes Google Gemini AI for processing profile data. By using EVOSKILL, you acknowledge that your input data may be processed by third-party AI models to generate insights.
                  </p>

                  <h3 className="text-xl font-bold text-indigo-400 mt-8">5. Contact Us</h3>
                  <p>
                    If you have any questions about this Privacy Policy, please contact us at support@workflowwizards.com.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {userName && view === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <SettingsPage theme={theme} setTheme={setTheme} />
            </motion.div>
          )}

          {view === 'login' && (
            <LoginPage setView={setView} onLogin={(name) => setUserName(name)} />
          )}
        </AnimatePresence>
      </main>

      <footer className="py-12 border-t border-white/5 bg-black/50">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-8">
          <p className="text-sm text-white/30">Developed by Work Flow Wizards 2026</p>
          <div className="flex gap-6 text-sm text-white/40">
            <button onClick={() => setView('privacy')} className="hover:text-white transition-colors">Privacy</button>
            <button onClick={() => setView('home')} className="hover:text-white transition-colors">Terms</button>
            <button onClick={() => setView('contact')} className="hover:text-white transition-colors">Contact</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
