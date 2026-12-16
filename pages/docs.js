import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { Play, X, Loader2, Copy, CheckCircle2, Search, Code, Terminal, FileJson } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

import useSWR from 'swr';
import { CATEGORIES, ADULT_CATEGORY } from '../lib/endpoints';
import dynamic from 'next/dynamic';
import { openSmartlink } from '../lib/ads';
import Reveal from '../components/Reveal';
const CrystalGlobe = dynamic(() => import('../components/CrystalGlobe'), { ssr: false });

export default function Docs() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, mutate } = useAuth(); 
  const { toast } = useToast();
  
  const [selectedApi, setSelectedApi] = useState(null);
  const [inputValues, setInputValues] = useState({});
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCat, setActiveCat] = useState('all');
  const [ageGate, setAgeGate] = useState(false);
  const [ageChecked, setAgeChecked] = useState(false);
  const [ageBusy, setAgeBusy] = useState(false);
  // 18+ category එක admin on කරලා තියෙනවාද කියලා
  const { data: pub } = useSWR('/api/settings', (u) => axios.get(u).then((r) => r.data), { refreshInterval: 60000 });
  const adultOn = !!pub?.adultEnabled;
  const adultOk = adultOn && !!user?.adultConfirmed;
  const chipCats = adultOn ? [...CATEGORIES, ADULT_CATEGORY] : CATEGORIES;

  const pickCat = (id) => {
    if (id === 'adult' && !adultOk) {
      if (!user) { toast.warning('Please log in first. This category is for confirmed adults only.', '18+ category'); return; }
      setAgeGate(true);
      return;
    }
    setActiveCat(id);
  };

  const confirmAge = async () => {
    setAgeBusy(true);
    try {
      await axios.post('/api/auth/confirm-adult', { confirm: true });
      await mutate();
      setAgeGate(false); setAgeChecked(false); setActiveCat('adult');
      toast.success('Age confirmed. Please use this category responsibly.', '18+ unlocked');
    } catch (e) { toast.error(e.response?.data?.error || 'Could not confirm. Try again.'); }
    setAgeBusy(false);
  };
  // Home page එකෙන් /docs?cat=anime වගේ ආවොත් ඒ category එක open කරනවා
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get('cat');
    if (c && CATEGORIES.some((x) => x.id === c)) setActiveCat(c);
  }, []);
  
  const [activeTab, setActiveTab] = useState('response'); 
  const [copiedType, setCopiedType] = useState(null); 

  const handleTryLive = (api) => {
    setSelectedApi(api);
    setResponse(null);
    setActiveTab('response');
    const initialValues = {};
    api.params.forEach(param => {
      initialValues[param.name] = param.defaultValue;
    });
    setInputValues(initialValues);
  };

  const sendRequest = async () => {
    openSmartlink(); // Send Request ඔබද්දී smartlink එකකුත් open වෙනවා
    if (!user) return toast.warning('Please log in to try the API.', 'Login required');
    setLoading(true);
    setResponse(null);
    setActiveTab('response'); 
    try {
      const queryParams = new URLSearchParams({ ...inputValues, api_key: user.apiKey }).toString();
      const res = await axios.get(`/api/proxy${selectedApi.path}?${queryParams}`);
      setResponse(res.data);
      
      if (!res.data.error) {
        mutate(); 
      }
    } catch (error) {
      setResponse(error.response?.data || { error: "Request failed" });
    }
    setLoading(false);
  };

  const getLiveUrl = () => {
    if (!selectedApi || !user) return '';
    const queryParams = new URLSearchParams({ ...inputValues, api_key: user.apiKey }).toString();
    const domain = typeof window !== 'undefined' ? window.location.origin : 'https://free.shaggytech.online';
    return `${domain}/api/proxy${selectedApi.path}?${queryParams}`;
  };

  const getCurl = () => `curl -X GET "${getLiveUrl()}"`;
  const getFetch = () => `fetch("${getLiveUrl()}")\n  .then(response => response.json())\n  .then(data => console.log(data))\n  .catch(error => console.error(error));`;

  const handleCopy = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  // Search + category filter
  const term = searchTerm.trim().toLowerCase();
  const visibleCats = (activeCat === 'adult' && adultOk ? [ADULT_CATEGORY] : CATEGORIES)
    .filter((c) => activeCat === 'all' || c.id === activeCat)
    .map((c) => ({
      ...c,
      groups: c.groups
        .map((g) => ({ ...g, endpoints: g.endpoints.filter((api) => !term || api.name.toLowerCase().includes(term) || api.path.toLowerCase().includes(term) || g.name.toLowerCase().includes(term)) }))
        .filter((g) => g.endpoints.length),
    }))
    .filter((c) => c.groups.length);
  const totalRoutes = CATEGORIES.reduce((n, c) => n + c.groups.reduce((m, g) => m + g.endpoints.length, 0), 0);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />

      <div className="flex-1 lg:ml-[280px] w-full pt-16 lg:pt-0 relative">
        {/* 3D crystal globe background */}
        <div className="pointer-events-none fixed inset-0 lg:left-[280px] z-0 overflow-hidden" aria-hidden="true">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(127,29,29,0.25),transparent_60%)]" />
          <CrystalGlobe className="absolute w-[130vw] h-[130vw] max-w-[900px] max-h-[900px] -right-[35vw] top-[8vh] md:w-[70vw] md:h-[70vw] md:-right-[12vw] md:top-[2vh] opacity-60 md:opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#050505]/40 to-[#050505]" />
        </div>
        <main className="p-4 md:p-10 max-w-6xl mx-auto relative z-10">
          <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold mb-2">API Directory</h1>
              <p className="text-gray-400 text-sm">Select an endpoint to test live. ({totalRoutes} routes)</p>
            </div>
            {user && (
              <div className="bg-red-500/10 border border-red-500/30 px-4 py-2 rounded-xl flex items-center gap-2 shadow-[0_0_15px_rgba(220,38,38,0.2)]">
                <span className="text-red-500 font-bold">{user.requestsRemaining}</span>
                <span className="text-xs text-gray-400">Requests Left</span>
              </div>
            )}
          </div>
          
          <div className="relative max-w-md mb-8">
            <Search className="absolute left-4 top-3.5 text-gray-500" size={20} />
            <input type="text" placeholder="Search API..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-[#0f0f11] border border-gray-800 rounded-xl py-3 pl-12 pr-4 text-white focus:border-red-500 outline-none transition-colors" />
          </div>

          {/* Category chips */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-8 -mx-4 px-4 custom-scrollbar">
            {[{ id: 'all', name: 'All', emoji: '✨' }, ...chipCats].map((c) => (
              <button key={c.id} onClick={() => pickCat(c.id)} className={`shrink-0 px-4 py-2 rounded-xl text-sm font-bold border transition-all btn-press ${activeCat === c.id ? 'bg-red-600 border-red-500 text-white shadow-[0_0_15px_rgba(220,38,38,0.3)]' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'}`}>
                <span className="mr-1.5">{c.emoji}</span>{c.name}
              </button>
            ))}
          </div>

          {visibleCats.length === 0 && <p className="text-gray-500 text-center py-16">No endpoints match your search.</p>}

          <div className="space-y-12">
            {visibleCats.map((cat) => (
              <section key={cat.id}>
                <div className="flex items-center gap-3 mb-5">
                  <span className="text-2xl">{cat.emoji}</span>
                  <h2 className="text-xl font-bold">{cat.name}</h2>
                  <div className="flex-1 h-px bg-gradient-to-r from-white/10 to-transparent" />
                </div>
                <div className="space-y-6">
                  {cat.groups.map((group) => (
                    <div key={group.name}>
                      <p className="text-xs font-bold text-red-400 uppercase tracking-widest mb-3">{group.name}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {group.endpoints.map((api, ai) => (
                          <Reveal key={api.path} delay={Math.min(ai, 6) * 50} className="spot glass-panel p-5 rounded-2xl flex flex-col group">
                            <div className="flex justify-between items-center mb-3">
                              <span className="bg-red-500/10 text-red-400 text-[10px] font-bold px-2 py-1 rounded border border-red-500/20">GET</span>
                              <span className="text-[10px] text-gray-500">{api.params.map((p) => p.name).join(' · ')}</span>
                            </div>
                            <h3 className="text-base font-bold mb-1 group-hover:text-red-400 transition-colors">{api.name} {api.comingSoon && <span className="ml-1 align-middle text-[10px] font-bold text-yellow-400 bg-yellow-500/10 border border-yellow-500/30 px-1.5 py-0.5 rounded">SOON</span>}</h3>
                            <p className="text-xs text-gray-500 font-mono mb-4 flex-1 break-all">{api.path}</p>
                            {api.comingSoon ? (
                              <div className="w-full bg-white/5 border border-white/10 text-gray-500 text-sm font-bold py-2.5 rounded-lg text-center">Coming soon</div>
                            ) : (
                              <button onClick={() => handleTryLive(api)} className="w-full bg-gradient-to-r from-red-700 to-red-500 hover:from-red-600 hover:to-red-400 text-white text-sm font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all btn-press shadow-lg shadow-red-900/20">
                                <Play size={14} /> Try Live
                              </button>
                            )}
                          </Reveal>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </main>
      </div>

      {selectedApi && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 md:p-4 z-[100]">
          <div className="bg-[#0a0a0c] w-full max-w-4xl rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(220,38,38,0.15)] flex flex-col max-h-[90vh] overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent"></div>
            <div className="px-6 py-4 flex items-center justify-between border-b border-white/5 bg-[#0f0f11]/50 shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-red-500/20 p-2 rounded-lg"><Code size={18} className="text-red-500"/></div>
                <div>
                  <h2 className="text-xl font-bold text-white">{selectedApi.name}</h2>
                  <p className="text-xs text-gray-400 font-mono">GET {selectedApi.path}</p>
                </div>
              </div>
              <button onClick={() => setSelectedApi(null)} className="text-gray-400 hover:text-white bg-white/5 p-2 rounded-xl btn-press"><X size={20} /></button>
            </div>
            
            <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
              <div className="w-full md:w-[45%] flex flex-col border-b md:border-b-0 md:border-r border-white/5 bg-[#0f0f11]/30 h-[50vh] md:h-auto overflow-hidden">
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                  <div className="mb-6">
                    <label className="block text-xs font-bold text-gray-400 mb-2">REQUEST URL</label>
                    <div className="bg-black/60 border border-gray-800 rounded-xl p-3 flex flex-col gap-3">
                      <code className="text-cyan-400 text-[11px] break-all font-mono">{getLiveUrl() || "Please login"}</code>
                      <button onClick={() => handleCopy(getLiveUrl(), 'url')} className="self-end bg-[#1a1a20] hover:bg-[#25252a] text-gray-300 text-xs font-bold py-1.5 px-4 rounded-lg flex items-center gap-2 btn-press">
                        {copiedType === 'url' ? <CheckCircle2 size={14} className="text-green-500"/> : <Copy size={14} />} {copiedType === 'url' ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-4 mb-6">
                    <label className="block text-xs font-bold text-gray-400 mb-2">PARAMETERS</label>
                    {selectedApi.params.map((param) => (
                      <div key={param.name}>
                        <label className="block text-xs font-semibold text-gray-400 mb-1">{param.name}</label>
                        <input type="text" value={inputValues[param.name] || ''} className="w-full bg-black/60 border border-gray-800 rounded-lg p-3 text-sm text-gray-200 focus:border-red-500 outline-none font-mono" onChange={(e) => setInputValues({...inputValues, [param.name]: e.target.value})} />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-2">API KEY (AUTO)</label>
                    <input type="text" readOnly value={user ? user.apiKey : "Please login"} className="w-full bg-black/60 border border-gray-800 rounded-lg p-3 text-sm text-red-400 outline-none font-mono" />
                  </div>
                </div>
                <div className="p-6 pt-0 mt-auto shrink-0">
                  <button onClick={sendRequest} disabled={loading || !user} className="w-full bg-gradient-to-r from-red-700 to-red-500 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 btn-press disabled:opacity-50">
                    {loading ? <Loader2 className="animate-spin" size={20} /> : <Play size={20} />} Send Request
                  </button>
                </div>
              </div>

              <div className="w-full md:w-[55%] flex flex-col bg-[#050505] h-[50vh] md:h-auto overflow-hidden">
                <div className="p-4 pb-0 shrink-0">
                  <div className="flex gap-2 bg-[#0f0f11] p-1 rounded-xl border border-white/5">
                    {['response', 'curl', 'fetch'].map(tab => (
                      <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg capitalize ${activeTab === tab ? 'bg-red-500/20 text-red-400' : 'text-gray-500'}`}>{tab}</button>
                    ))}
                  </div>
                </div>
                <div className="flex-1 p-4 relative overflow-hidden">
                  <div className="w-full h-full relative rounded-2xl border border-white/10 bg-[#0a0a0c] overflow-hidden flex flex-col">
                    <div className="flex justify-between items-center px-4 py-2 bg-white/5 border-b border-white/5">
                      <div className="flex gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div><div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div><div className="w-2.5 h-2.5 rounded-full bg-green-500/50"></div></div>
                      <span className="text-[10px] text-gray-500 font-mono">{activeTab === 'response' ? 'output.json' : activeTab === 'curl' ? 'request.sh' : 'script.js'}</span>
                      <button onClick={() => handleCopy(activeTab === 'response' ? JSON.stringify(response, null, 2) : activeTab === 'curl' ? getCurl() : getFetch(), activeTab)} className="text-gray-400 hover:text-white btn-press">{copiedType === activeTab ? <CheckCircle2 size={14} className="text-green-500"/> : <Copy size={14} />}</button>
                    </div>
                    <div className="flex-1 overflow-auto custom-scrollbar p-4">
                      {activeTab === 'response' && (loading ? (
                        <div className="flex h-full flex-col items-center justify-center gap-4">
                          <div className="relative w-16 h-16">
                            <div className="absolute inset-0 rounded-full border-2 border-red-500/15" />
                            <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-red-500 animate-spin" />
                            <div className="absolute inset-3 rounded-full border border-transparent border-b-orange-400/70 animate-spin" style={{ animationDuration: '1.4s', animationDirection: 'reverse' }} />
                            <div className="absolute inset-[32%] rounded-full bg-red-600/40 blur-sm animate-pulse" />
                          </div>
                          <div className="w-full max-w-[220px] space-y-2">
                            {[90, 70, 80].map((w, i) => <div key={i} className="h-2 rounded bg-white/5 overflow-hidden"><div className="h-full bg-gradient-to-r from-transparent via-red-500/40 to-transparent animate-pulse" style={{ width: `${w}%`, animationDelay: `${i * 0.2}s` }} /></div>)}
                          </div>
                          <p className="text-xs font-mono text-gray-500">Sending request…</p>
                        </div>
                      ) : response ? <pre className="text-green-400 text-xs font-mono whitespace-pre-wrap break-all">{JSON.stringify(response, null, 2)}</pre> : <div className="text-gray-600 text-center mt-10">Click "Send Request"</div>)}
                      {activeTab === 'curl' && <pre className="text-cyan-400 text-xs font-mono whitespace-pre-wrap break-all">{getCurl()}</pre>}
                      {activeTab === 'fetch' && <pre className="text-yellow-400 text-xs font-mono whitespace-pre-wrap break-all">{getFetch()}</pre>}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 18+ age confirmation */}
      {ageGate && (
        <div className="fixed inset-0 z-[10001] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setAgeGate(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-3xl border border-red-500/30 bg-[#0d0d10] p-6 shadow-[0_0_60px_rgba(220,38,38,0.2)]">
            <div className="text-4xl mb-3">🔞</div>
            <h3 className="text-xl font-bold text-white">Adults only</h3>
            <p className="text-sm text-gray-400 mt-2 leading-relaxed">
              This category contains adult content. You must be <b className="text-white">18 or older</b> to continue. Your confirmation is saved with the date to your account.
            </p>
            <label className="flex items-start gap-3 mt-5 text-sm text-gray-300 cursor-pointer">
              <input type="checkbox" checked={ageChecked} onChange={(e) => setAgeChecked(e.target.checked)} className="mt-1 w-4 h-4 accent-red-600" />
              <span>I am at least 18 years old, and viewing adult content is legal where I live.</span>
            </label>
            <div className="flex gap-3 mt-6">
              <button onClick={() => { setAgeGate(false); setAgeChecked(false); }} className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 text-gray-300 font-bold text-sm btn-press">I am under 18</button>
              <button onClick={confirmAge} disabled={!ageChecked || ageBusy} className="flex-1 py-3 rounded-xl bg-red-600 text-white font-bold text-sm btn-press disabled:opacity-40">{ageBusy ? 'Please wait…' : 'Continue'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
