import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Script from 'next/script';
import { POPUNDER_SRC, SOCIALBAR_SRC } from '../lib/ads';

// Popunder + social bar - site එකේ හැම page එකකම (admin හැර)
export default function SiteAds() {
  const { pathname } = useRouter();
  const isAdmin = pathname.startsWith('/admin');

  // Ads load වුණාට පස්සේ admin page එකට ආවොත් reload කරලා ads අයින් කරනවා
  useEffect(() => {
    if (isAdmin && window.__shaggyAds) window.location.reload();
  }, [isAdmin]);

  if (isAdmin) return null;
  return (
    <>
      <Script id="ads-popunder" src={POPUNDER_SRC} strategy="afterInteractive" data-cfasync="false" onLoad={() => { window.__shaggyAds = true; }} />
      <Script id="ads-socialbar" src={SOCIALBAR_SRC} strategy="afterInteractive" data-cfasync="false" onLoad={() => { window.__shaggyAds = true; }} />
    </>
  );
}
