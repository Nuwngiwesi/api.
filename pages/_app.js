import { useEffect } from 'react';
import '../styles/globals.css';
import '../styles/animations.css';
import dynamic from 'next/dynamic';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../components/Toast';
import { useRouter } from 'next/router';
import SeoHead from '../components/SeoHead';
import AnnouncementBar from '../components/AnnouncementBar';
// AI chat එක පස්සේ load වෙනවා - පළමු page load එක ඉක්මන් වෙන්න
const AiAssistant = dynamic(() => import('../components/AiAssistant'), { ssr: false });
import RouteLoader from '../components/RouteLoader';

export default function MyApp({ Component, pageProps }) {
  const router = useRouter();

  // Earn page එකේ ads load වුණාට පස්සේ වෙන page එකකට ගියොත් full reload කරනවා
  // (එතකොට docs වගේ pages වල ads පේන්නේ නෑ)
  // Cards මත mouse එක යද්දී spotlight glow එකක් (.spot class එක තියෙන ඒවාට)
  useEffect(() => {
    const move = (e) => {
      const el = e.target.closest?.('.spot');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', move, { passive: true });
    return () => document.removeEventListener('pointermove', move);
  }, []);

  useEffect(() => {
    const onRoute = (url) => {
      if (window.__shaggyAds && !url.startsWith('/free')) window.location.reload();
    };
    router.events.on('routeChangeComplete', onRoute);
    return () => router.events.off('routeChangeComplete', onRoute);
  }, [router]);


  return (
    <ToastProvider>
      <SeoHead />
      <RouteLoader />
      <AuthProvider>
        <div key={router.pathname} className="page-enter">
          <Component {...pageProps} />
        </div>
        <AnnouncementBar />
        <AiAssistant />
      </AuthProvider>
    </ToastProvider>
  );
}
