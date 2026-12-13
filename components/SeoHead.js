import Head from 'next/head';
import { useRouter } from 'next/router';

const SITE = 'SHAGGY API';
const URL = 'https://free.shaggytech.online';
const DESC = 'Free Sri Lankan API for developers: Sinhala subtitle movies, anime, cartoons, AI models, YouTube, TikTok and Facebook downloaders, and past papers. Get 1,000 free requests every day.';

// Page එක අනුව title එක
const TITLES = {
  '/': 'Free API for Developers',
  '/docs': 'API Documentation',
  '/dashboard': 'Dashboard',
  '/free': 'Free Requests',
  '/login': 'Login or Register',
  '/pricing': 'Pricing',
  '/shop': 'Shop',
  '/rules': 'Rules',
  '/terms': 'Terms of Service',
  '/profile': 'Profile',
  '/report': 'Report a Problem',
  '/admin': 'Admin Panel',
  '/status': 'Live System Status',
};

export default function SeoHead() {
  const { pathname } = useRouter();
  const title = `${TITLES[pathname] || 'Free API'} | ${SITE}`;
  const noIndex = ['/admin', '/dashboard', '/profile'].includes(pathname);

  return (
    <Head>
      <title>{title}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" />
      <meta name="description" content={DESC} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="theme-color" content="#050505" />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      <link rel="canonical" href={`${URL}${pathname === '/' ? '' : pathname}`} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={DESC} />
      <meta property="og:url" content={`${URL}${pathname}`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={DESC} />
    </Head>
  );
}
