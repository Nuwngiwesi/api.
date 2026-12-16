import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { Gift, Star, ExternalLink, CheckCircle2, Lock, Clock, Loader2, Info, Hourglass, Zap, ShieldCheck } from 'lucide-react';

// Smartlinks - මේ දෙකටම ගිහින් තත්පර 5ක් ඉන්න ඕන
import { SMARTLINKS as SL } from '../lib/ads';
const SMARTLINKS = { 1: SL[0], 2: SL[1] };
const AD_SECONDS = 5;
const DAILY_REWARD = 1000;

function timeLeft(target, now) {
  const ms = new Date(target).getTime() - now;
  if (ms <= 0) return null;
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  if (h >= 24) return `${Math.floor(h / 24)}d ${h % 24}h`;
  return h > 0 ? `${h}h ${m}m` : `${m}m ${s}s`;
}

export default function FreeRequests() {
  const { user, loading, mutate } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [away, setAway] = useState(null);
  const [busy, setBusy] = useState('');
  const [spinResult, setSpinResult] = useState(null);
  const [now, setNow] = useState(Date.now());
  const awayRef = useRef(null);
  const finishRef = useRef(null);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // ── Sponsor task logic ──
  // Page එක පේන්නේ නැතුව (sponsor tab එකේ) ගතකරපු කාලය විතරක් ගණන් කරනවා.
  // Ad එකේ popunder එකෙන් එන blur/focus වලට අහු වෙන්නේ නෑ, page එක reload වුණත් state එක නැති වෙන්නේ නෑ.
  const PENDING_KEY = 'shaggy_ad_pending';
  const savePending = (p) => {
    awayRef.current = p;
    try { p ? localStorage.setItem(PENDING_KEY, JSON.stringify(p)) : localStorage.removeItem(PENDING_KEY); } catch (e) {}
  };

  finishRef.current = async () => {
    const p = awayRef.current;
    if (!p || p.checking) return;
    const awayMs = p.hiddenMs + (p.hiddenSince ? Date.now() - p.hiddenSince : 0);

    // කවදාවත් page එකෙන් ගියේ නැත්නම් (sponsor tab එක open වුණේ නෑ) - බලාගෙන ඉන්නවා
    if (awayMs === 0) return;

    if (awayMs < AD_SECONDS * 1000) {
      savePending(null);
      setAway(null);
      toast.error(`You came back after ${Math.floor(awayMs / 1000)}s. Stay at least ${AD_SECONDS} seconds on the sponsor page, then try again.`, 'Task not completed');
      return;
    }

    awayRef.current = { ...p, checking: true };
    try {
      await axios.post('/api/free/ad-task', { action: 'complete', slot: p.slot });
      toast.success(`Sponsor ${p.slot} verified.`, 'Task completed');
      await mutate();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Verification failed. Try again.', 'Task not completed');
    }
    savePending(null);
    setAway(null);
  };

  useEffect(() => {
    // Reload වුණොත් කලින් තිබ්බ task එක ආපහු ගන්නවා
    try {
      const saved = JSON.parse(localStorage.getItem(PENDING_KEY) || 'null');
      if (saved && Date.now() - saved.openedAt < 30 * 60 * 1000) {
        awayRef.current = saved;
        setAway({ slot: saved.slot });
        if (!document.hidden) setTimeout(() => finishRef.current(), 300);
      } else if (saved) {
        localStorage.removeItem(PENDING_KEY);
      }
    } catch (e) {}

    const onVis = () => {
      const p = awayRef.current;
      if (!p || p.checking) return;
      if (document.hidden) {
        savePending({ ...p, hiddenSince: Date.now() });
      } else {
        const hiddenMs = p.hiddenMs + (p.hiddenSince ? Date.now() - p.hiddenSince : 0);
        savePending({ ...p, hiddenMs, hiddenSince: null });
        finishRef.current();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pageshow', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pageshow', onVis);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openSponsor = (slot) => {
    // Start එක window.open එකට කලින් යවනවා (keepalive = tab එක මාරු වුණත් request එක යනවා)
    try {
      fetch('/api/free/ad-task', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'start', slot }), keepalive: true, credentials: 'same-origin' });
    } catch (e) {}

    savePending({ slot, openedAt: Date.now(), hiddenMs: 0, hiddenSince: null });
    const w = window.open(SMARTLINKS[slot], '_blank');
    if (!w) {
      // Ad එකේ popunder එක tap එක අරගත්තොත් මෙහෙම වෙනවා
      savePending(null);
      return toast.warning('Tap "Open Sponsor" again. If it still does not open, allow pop-ups for this site.', 'Sponsor did not open');
    }
    try { w.opener = null; } catch (e) {}
    setAway({ slot });
  };

  const cancelAway = () => { savePending(null); setAway(null); };

  const claimDaily = async () => {
    setBusy('daily');
    try {
      await axios.post('/api/free/claim-daily');
      toast.success(`${DAILY_REWARD.toLocaleString()} requests added. They expire in 3 days.`, 'Daily reward claimed');
      mutate();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Claim failed.');
    }
    setBusy('');
  };

  const spinWheel = async () => {
    setBusy('spin');
    setSpinResult(null);
    try {
      const res = await axios.post('/api/free/spin');
      await new Promise((r) => setTimeout(r, 1500));
      setSpinResult(res.data.reward);
      toast.success(`You won ${res.data.reward} requests!`, 'Lucky spin');
      mutate();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Spin failed.');
    }
    setBusy('');
  };

  if (loading || !user) {
    return <div className="min-h-screen bg-[#050505] flex justify-center items-center"><Loader2 className="animate-spin text-red-500" size={40} /></div>;
  }

  const earn = user.earn || {};
  const tasks = earn.tasks || {};
  const adsDone = tasks.s1 && tasks.s2;
  const claimWait = earn.nextClaimAt && timeLeft(earn.nextClaimAt, now);
  const spinWait = earn.nextSpinAt && timeLeft(earn.nextSpinAt, now);
  const activeLeft = earn.activeUntil && timeLeft(earn.activeUntil, now);
  const batches = earn.batches || [];

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">

      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />

      <div className="flex-1 lg:ml-[280px] w-full pt-20 lg:pt-10 p-4 md:p-10">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-800 mb-2">Free Request Center</h1>
            <p className="text-gray-400 text-sm">Visit 2 sponsors, claim {DAILY_REWARD.toLocaleString()} requests every day.</p>
          </div>

          {/* Status */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="glass-panel p-4 rounded-2xl border border-white/10">
              <p className="text-xs text-gray-500">Balance</p>
              <p className="text-2xl font-black text-white">{user.requestsRemaining?.toLocaleString()}</p>
            </div>
            <div className={`glass-panel p-4 rounded-2xl border ${user.isActive ? 'border-green-500/30' : 'border-red-500/30'}`}>
              <p className="text-xs text-gray-500">Account</p>
              <p className={`text-lg font-bold ${user.isActive ? 'text-green-400' : 'text-red-400'}`}>{user.isActive ? 'Active' : 'Inactive'}</p>
              <p className="text-[11px] text-gray-500">{user.isActive && activeLeft ? `for ${activeLeft}` : 'Claim daily to activate'}</p>
            </div>
          </div>

          {/* How it works */}
          <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-4 mb-6 flex gap-3">
            <Info className="text-blue-400 shrink-0 mt-0.5" size={18} />
            <div className="text-xs text-gray-300 space-y-1.5 leading-relaxed">
              <p><b className="text-white">1.</b> Open both sponsor links and stay on each page for at least <b>{AD_SECONDS} seconds</b>. Coming back early does not count.</p>
              <p><b className="text-white">2.</b> Claim <b>{DAILY_REWARD.toLocaleString()} requests</b> once every 24 hours.</p>
              <p><b className="text-white">3.</b> Every claimed batch <b>expires 3 days after you claim it</b>. Unused requests from that batch are removed.</p>
              <p><b className="text-white">4.</b> Come back and claim every day to stay active. Active accounts can keep claiming with <b>no overall limit</b>.</p>
              <p className="text-gray-500">Purchased requests never expire. <Link href="/rules" className="text-red-400 underline">Full rules</Link></p>
            </div>
          </div>

          {/* Step 1: sponsors */}
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Step 1 · Visit sponsors</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {[1, 2].map((slot) => {
              const done = tasks[`s${slot}`];
              const waiting = away?.slot === slot;
              return (
                <div key={slot} className={`glass-panel p-5 rounded-2xl border ${done ? 'border-green-500/30' : 'border-white/10'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${done ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                        {done ? <CheckCircle2 className="text-green-400" size={20} /> : <ExternalLink className="text-red-400" size={20} />}
                      </div>
                      <div>
                        <p className="font-bold">Sponsor {slot}</p>
                        <p className="text-xs text-gray-500">Stay {AD_SECONDS} seconds</p>
                      </div>
                    </div>
                    {done && <span className="text-xs font-bold text-green-400">Done</span>}
                  </div>
                  {waiting ? (
                    <div className="flex gap-2">
                      <div className="flex-1 flex items-center justify-center gap-2 bg-yellow-500/10 text-yellow-400 py-3 rounded-xl text-sm font-bold"><Hourglass size={16} className="animate-pulse" /> Stay 5s, then come back</div>
                      <button onClick={cancelAway} className="px-4 rounded-xl bg-white/5 text-gray-400 text-sm btn-press">Cancel</button>
                    </div>
                  ) : (
                    <button onClick={() => openSponsor(slot)} disabled={done || !!away} className={`w-full py-3 rounded-xl font-bold text-sm btn-press ${done ? 'bg-green-600/20 text-green-400' : 'bg-red-600 hover:bg-red-500 disabled:opacity-50'}`}>
                      {done ? 'Completed' : `Open Sponsor ${slot}`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Step 2: rewards */}
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Step 2 · Claim rewards</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="glass-panel p-6 rounded-3xl border border-white/10 flex flex-col items-center text-center">
              <Gift size={40} className="text-red-500 mb-3" />
              <h3 className="text-xl font-bold mb-1">Daily {DAILY_REWARD.toLocaleString()} Requests</h3>
              <p className="text-gray-400 text-xs mb-5">Expires 3 days after claiming</p>
              <RewardButton busy={busy === 'daily'} wait={claimWait} locked={!adsDone} onClick={claimDaily} label={`Claim ${DAILY_REWARD.toLocaleString()}`} color="bg-red-600 hover:bg-red-500" />
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-white/10 flex flex-col items-center text-center">
              <div className={`w-20 h-20 rounded-full border-4 border-dashed border-yellow-500 flex items-center justify-center mb-3 ${busy === 'spin' ? 'animate-spin' : ''}`}>
                {spinResult ? <span className="text-xl font-black">+{spinResult}</span> : <Star className="text-yellow-500" size={28} />}
              </div>
              <h3 className="text-xl font-bold mb-1">Lucky Spin</h3>
              <p className="text-gray-400 text-xs mb-5">Win 20 or 40 requests · once a day</p>
              <RewardButton busy={busy === 'spin'} wait={spinWait} locked={!adsDone} onClick={spinWheel} label="Spin Now" color="bg-yellow-500 hover:bg-yellow-400 text-black" />
            </div>
          </div>

          {/* Active batches */}
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Your free requests</h2>
          <div className="glass-panel rounded-2xl border border-white/10 divide-y divide-white/5 mb-10">
            {batches.length === 0 && <p className="text-gray-500 text-sm p-5 text-center">No active free requests. Claim your daily reward above.</p>}
            {batches.map((b, i) => (
              <div key={i} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Zap size={16} className="text-red-400" />
                  <div>
                    <p className="text-sm font-bold capitalize">{b.source} · {b.left.toLocaleString()} / {b.amount.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">left in this batch</p>
                  </div>
                </div>
                <span className="text-xs text-orange-400 flex items-center gap-1"><Clock size={12} /> {timeLeft(b.expiresAt, now) || 'expiring'}</span>
              </div>
            ))}
          </div>

          <p className="text-center text-[11px] text-gray-600 flex items-center justify-center gap-1 mb-6"><ShieldCheck size={12} /> Ads keep {`SHAGGY API`} free for everyone.</p>
        </div>
      </div>
    </div>
  );
}

function RewardButton({ busy, wait, locked, onClick, label, color }) {
  if (wait) {
    return <div className="w-full py-3 rounded-xl bg-white/5 text-gray-400 font-bold text-sm flex items-center justify-center gap-2"><Clock size={16} /> Next in {wait}</div>;
  }
  if (locked) {
    return <div className="w-full py-3 rounded-xl bg-white/5 text-gray-500 font-bold text-sm flex items-center justify-center gap-2"><Lock size={16} /> Complete Step 1 first</div>;
  }
  return (
    <button onClick={onClick} disabled={busy} className={`w-full py-3 rounded-xl font-bold text-sm btn-press flex items-center justify-center gap-2 ${color}`}>
      {busy ? <><Loader2 size={16} className="animate-spin" /> Please wait…</> : label}
    </button>
  );
}
