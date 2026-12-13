import { useState } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import LiveNumber from '../components/LiveNumber';
import dynamic from 'next/dynamic';
import Reveal from '../components/Reveal';
// Heavy components පස්සේ load වෙනවා (page එක ඉක්මනට open වෙන්න)
const ApiFlowDemo = dynamic(() => import('../components/ApiFlowDemo'), { ssr: false, loading: () => <div className="skeleton h-[420px]" /> });
const CrystalGlobe = dynamic(() => import('../components/CrystalGlobe'), { ssr: false });
import { useAuth } from '../context/AuthContext';
import { ALL_ENDPOINTS, CATEGORIES } from '../lib/endpoints';
import { Box, Activity, ShieldCheck, Zap, ArrowRight, Gift, Bot, Gauge, Lock, Languages, Radio, ChevronDown, UserPlus, KeyRound, Rocket, Copy, Check, Sparkles } from 'lucide-react';

const fetcher = (url) => axios.get(url).then((res) => res.data);
const BASE = 'https://free.shaggytech.online/api/proxy';

const FEATURES = [
  { icon: Gift, title: '1,000 free requests daily', text: 'Visit two sponsors, claim every day. Active users never run out.' },
  { icon: Gauge, title: 'Fast smart cache', text: 'Repeated searches come back in milliseconds from our cache.' },
  { icon: Lock, title: 'Secure gateway', text: 'Hashed keys, rate limits and encrypted download links.' },
  { icon: Bot, title: 'Shaggy AI assistant', text: 'Ask anything about the API, get WhatsApp bot code instantly.' },
  { icon: Languages, title: 'සිංහල & English', text: 'Sinhala subtitles, dubbed cartoons, textbooks and AI that speaks Sinhala.' },
  { icon: Radio, title: 'Live status', text: 'Every endpoint is monitored. See uptime and speed any time.' },
];

const STEPS = [
  { icon: UserPlus, title: 'Create an account', text: 'Sign up with Google or email in seconds. 150 requests to start.' },
  { icon: KeyRound, title: 'Copy your API key', text: 'Your key is waiting on the dashboard. Keep it secret.' },
  { icon: Rocket, title: 'Call any endpoint', text: 'One key works for every API. Build bots, sites and apps.' },
];

const CODE = {
  'Node.js': `const axios = require("axios");

const { data } = await axios.get("${BASE}/v1/media/search", {
  params: { q: "spider" },
  headers: { "x-api-key": "YOUR_API_KEY" },
});
console.log(data.results);`,
  Python: `import requests

r = requests.get(
    "${BASE}/v1/media/search",
    params={"q": "spider"},
    headers={"x-api-key": "YOUR_API_KEY"},
)
print(r.json()["results"])`,
  cURL: `curl "${BASE}/v1/media/search?q=spider" \\
  -H "x-api-key: YOUR_API_KEY"`,
  'WhatsApp Bot': `// Baileys command: .movie spider
if (text.startsWith(".movie ")) {
  const q = text.slice(7);
  const { data } = await axios.get("${BASE}/v1/media/search", {
    params: { q }, headers: { "x-api-key": "YOUR_API_KEY" },
  });
  const m = data.results[0];
  await sock.sendMessage(jid, { image: { url: m.poster }, caption: "🎬 " + m.title });
}`,
};

const FAQ = [
  ['Is it really free?', 'Yes. You get 150 requests when you sign up and can claim 1,000 more every day on the Free Requests page. Paid packs are only for people who need more.'],
  ['Why do free requests expire?', 'Each claimed batch lasts 3 days. This keeps the service fair, so active users get unlimited requests by claiming daily.'],
  ['Can I use it in a WhatsApp bot?', 'Yes, that is the most popular use. Ask Shaggy AI (bottom-right button) for ready-to-use Baileys code.'],
  ['What happens if I send too many requests?', 'The limit is 60 requests per minute per key. Extra requests get a 429 error for a moment, then work again.'],
  ['How do I keep my key safe?', 'Never put it in public front-end code. Call the API from your bot or server. If it leaks, rotate it on the dashboard.'],
];

export default function Home() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [tab, setTab] = useState('Node.js');
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const { user } = useAuth();
  const { data: stats } = useSWR('/api/stats', fetcher, { refreshInterval: 2000, dedupingInterval: 1000 });

  const live = ALL_ENDPOINTS.filter((e) => !e.comingSoon).length;

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex overflow-x-hidden">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />

      {/* ── Animated background ── */}
      <div className="pointer-events-none fixed inset-0 lg:left-[280px] z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)', backgroundSize: '48px 48px', maskImage: 'radial-gradient(ellipse at 60% 20%, black 20%, transparent 70%)', WebkitMaskImage: 'radial-gradient(ellipse at 60% 20%, black 20%, transparent 70%)' }} />
        <div className="absolute -top-40 -left-32 w-[520px] h-[520px] rounded-full bg-red-700/20 blur-[120px] home-blob" />
        <div className="absolute top-[40%] -right-40 w-[480px] h-[480px] rounded-full bg-orange-600/10 blur-[120px] home-blob" style={{ animationDelay: '-6s' }} />
        <CrystalGlobe className="absolute w-[120vw] h-[120vw] max-w-[760px] max-h-[760px] -right-[45vw] -top-[10vw] md:w-[60vw] md:h-[60vw] md:-right-[10vw] md:-top-[6vw] opacity-50 md:opacity-70" speed={0.8} />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#050505]" />
      </div>
      <style>{`
        @keyframes homeBlob { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(40px,30px) scale(1.15); } }
        .home-blob { animation: homeBlob 14s ease-in-out infinite; }
        @keyframes homeShine { from { background-position: 0% 50%; } to { background-position: 200% 50%; } }
        .home-shine { background-size: 200% auto; animation: homeShine 4s linear infinite; }
      `}</style>

      <div className="flex-1 lg:ml-[280px] w-full min-w-0 pt-16 lg:pt-0 relative z-10">
        <main className="p-4 md:p-10 max-w-5xl mx-auto">

          {/* ── Hero ── */}
          <Reveal as="section" className="pt-10 md:pt-16 mb-12 text-center md:text-left">
            <div className="flex flex-wrap gap-2 justify-center md:justify-start mb-6">
              <span className="flex items-center gap-1.5 text-xs font-bold text-green-300 bg-green-500/10 border border-green-500/30 rounded-full px-3 py-1.5"><span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> All systems online</span>
              <span className="text-xs font-bold text-gray-300 bg-white/5 border border-white/10 rounded-full px-3 py-1.5">🇱🇰 Made in Sri Lanka</span>
              <span className="text-xs font-bold text-red-300 bg-red-500/10 border border-red-500/30 rounded-full px-3 py-1.5">{live} live endpoints</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 leading-[1.05]">
              One Key.<br />
              Every API <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-400 to-red-600 home-shine">You Need.</span>
            </h1>
            <p className="text-gray-400 text-lg max-w-2xl mb-8 mx-auto md:mx-0">
              Sinhala movies, anime, AI, downloaders, textbooks and more. One fast, secure API for your WhatsApp bots, websites and apps.
            </p>
            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <Link href={user ? '/dashboard' : '/login'} className="bg-gradient-to-r from-red-700 to-red-500 hover:from-red-600 hover:to-red-400 text-white font-bold py-4 px-7 rounded-xl flex items-center gap-2 btn-press btn-glow shadow-[0_10px_40px_rgba(220,38,38,0.35)]">
                {user ? 'Open Dashboard' : 'Get your free key'} <ArrowRight size={18} />
              </Link>
              <Link href="/docs" className="glass-panel text-white font-bold py-4 px-7 rounded-xl flex items-center gap-2 btn-press">
                <span className="font-mono text-red-500">{'>_'}</span> Browse APIs
              </Link>
            </div>
          </Reveal>

          {/* ── Live stats ── */}
          <Reveal as="section" className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-16">
            {[
              { icon: Box, val: ALL_ENDPOINTS.length, label: 'API Endpoints', sub: `${CATEGORIES.length} categories`, href: '/docs' },
              { icon: Activity, val: <LiveNumber value={stats?.requests} />, label: 'Total Calls', sub: 'Updates live', live: true },
              { icon: ShieldCheck, val: '99.9%', label: 'Uptime', sub: 'View system status', href: '/status' },
              { icon: Zap, val: user ? user.requestsRemaining?.toLocaleString() : '1,000', label: user ? 'Your Requests' : 'Free Daily', sub: user ? 'Remaining balance' : 'Claim every day', href: user ? '/free' : '/login' },
            ].map((stat, i) => (
              <Link key={i} href={stat.href || '#'} onClick={(e) => !stat.href && e.preventDefault()} className="spot glass-panel p-5 rounded-2xl relative block backdrop-blur-xl">
                {stat.live && <span className="absolute top-5 right-5 flex items-center gap-1.5 text-[10px] font-bold text-green-400"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> LIVE</span>}
                <stat.icon className="text-red-500 mb-4" size={24} />
                <h3 className="text-2xl font-bold mb-1">{stat.val}</h3>
                <p className="text-gray-300 text-sm font-medium">{stat.label}</p>
                <p className="text-gray-600 text-xs mt-1">{stat.sub}</p>
              </Link>
            ))}
          </Reveal>

          {/* ── Categories ── */}
          <Reveal as="section" className="mb-16">
            <h2 className="text-2xl md:text-3xl font-black mb-2">Everything in one place</h2>
            <p className="text-gray-400 text-sm mb-6">Tap a category to see its endpoints.</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {CATEGORIES.map((c, ci) => {
                const count = c.groups.reduce((n, g) => n + g.endpoints.length, 0);
                return (
                  <Reveal key={c.id} delay={ci * 60}>
                  <Link href={`/docs?cat=${c.id}`} className="spot group glass-panel rounded-2xl p-4 border border-white/5 backdrop-blur-xl block h-full">
                    <div className="flex items-start justify-between">
                      <span className="text-3xl">{c.emoji}</span>
                      <span className="text-[10px] font-bold text-red-300 bg-red-500/10 rounded-full px-2 py-0.5">{count}</span>
                    </div>
                    <p className="font-bold mt-3 group-hover:text-red-400 transition-colors">{c.name}</p>
                    <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">{c.groups.map((g) => g.name).join(' · ')}</p>
                  </Link>
                  </Reveal>
                );
              })}
            </div>
          </Reveal>

          {/* ── How it works video ── */}
          <Reveal as="section" className="mb-16">
            <h2 className="text-2xl md:text-3xl font-black mb-2">See it in action</h2>
            <p className="text-gray-400 text-sm mb-6">From one line of code to a working WhatsApp bot in seconds.</p>
            <ApiFlowDemo />
          </Reveal>

          {/* ── Features ── */}
          <Reveal as="section" className="mb-16">
            <h2 className="text-2xl md:text-3xl font-black mb-6">Why developers choose SHAGGY API</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {FEATURES.map((f, fi) => (
                <Reveal key={f.title} delay={fi * 70} className="spot glass-panel rounded-2xl p-5 border border-white/5 backdrop-blur-xl">
                  <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-3"><f.icon size={19} className="text-red-400" /></div>
                  <p className="font-bold mb-1">{f.title}</p>
                  <p className="text-sm text-gray-400 leading-relaxed">{f.text}</p>
                </Reveal>
              ))}
            </div>
          </Reveal>

          {/* ── 3 steps ── */}
          <Reveal as="section" className="mb-16">
            <h2 className="text-2xl md:text-3xl font-black mb-6">Start in 3 steps</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 relative">
              {STEPS.map((s, i) => (
                <Reveal key={s.title} delay={i * 120} className="spot glass-panel rounded-2xl p-5 border border-white/5 relative overflow-hidden backdrop-blur-xl">
                  <span className="absolute -right-2 -top-6 text-8xl font-black text-white/[0.03]">{i + 1}</span>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="w-8 h-8 rounded-full bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center text-sm font-black">{i + 1}</span>
                    <s.icon size={18} className="text-red-400" />
                  </div>
                  <p className="font-bold mb-1">{s.title}</p>
                  <p className="text-sm text-gray-400">{s.text}</p>
                </Reveal>
              ))}
            </div>
          </Reveal>

          {/* ── Code examples ── */}
          <Reveal as="section" className="mb-16">
            <h2 className="text-2xl md:text-3xl font-black mb-6">Copy, paste, done</h2>
            <div className="rounded-2xl border border-white/10 bg-black/70 overflow-hidden backdrop-blur-xl">
              <div className="flex items-center gap-1 p-2 border-b border-white/5 overflow-x-auto">
                {Object.keys(CODE).map((k) => (
                  <button key={k} onClick={() => setTab(k)} className={`shrink-0 px-3.5 py-2 rounded-lg text-xs font-bold ${tab === k ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white'}`}>{k}</button>
                ))}
                <button onClick={() => { navigator.clipboard.writeText(CODE[tab]); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="ml-auto shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-gray-400 hover:text-white">
                  {copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                </button>
              </div>
              <pre className="p-4 md:p-5 text-[12px] md:text-[13px] leading-relaxed font-mono text-gray-200 overflow-x-auto"><code>{CODE[tab]}</code></pre>
            </div>
          </Reveal>

          {/* ── FAQ ── */}
          <Reveal as="section" className="mb-16">
            <h2 className="text-2xl md:text-3xl font-black mb-6">Questions</h2>
            <div className="space-y-2">
              {FAQ.map(([qn, ans], i) => (
                <div key={qn} className="glass-panel rounded-2xl border border-white/5 overflow-hidden backdrop-blur-xl">
                  <button onClick={() => setOpenFaq(openFaq === i ? -1 : i)} className="w-full flex items-center justify-between gap-3 p-4 text-left font-bold">
                    {qn}
                    <ChevronDown size={18} className={`shrink-0 text-gray-500 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                  </button>
                  <div className={`grid transition-all duration-300 ${openFaq === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                    <p className="overflow-hidden px-4 text-sm text-gray-400 leading-relaxed"><span className="block pb-4">{ans}</span></p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          {/* ── CTA ── */}
          <Reveal as="section" className="mb-10 relative rounded-3xl overflow-hidden border border-red-500/20 p-8 md:p-12 text-center bg-gradient-to-br from-red-950/60 via-[#0d0d10] to-black">
            <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-red-600/20 blur-3xl" />
            <Sparkles className="mx-auto text-red-400 mb-4 relative" size={30} />
            <h2 className="text-3xl md:text-4xl font-black mb-3 relative">Build something today</h2>
            <p className="text-gray-400 mb-7 relative">Free key, {live} endpoints, and an AI helper that speaks Sinhala.</p>
            <Link href={user ? '/free' : '/login'} className="relative inline-flex bg-white text-black font-bold py-4 px-8 rounded-xl items-center gap-2 btn-press">
              {user ? 'Claim free requests' : 'Create free account'} <ArrowRight size={18} />
            </Link>
          </Reveal>

          <footer className="py-8 text-center text-xs text-gray-600 border-t border-white/5">
            <div className="flex flex-wrap justify-center gap-4 mb-3">
              <Link href="/docs" className="hover:text-white">Docs</Link>
              <Link href="/status" className="hover:text-white">Status</Link>
              <Link href="/pricing" className="hover:text-white">Pricing</Link>
              <Link href="/rules" className="hover:text-white">Rules</Link>
              <Link href="/terms" className="hover:text-white">Terms</Link>
            </div>
            © {new Date().getFullYear()} SHAGGY API · Made with ❤️ in Sri Lanka
          </footer>
        </main>
      </div>
    </div>
  );
}
