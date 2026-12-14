import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { Shield, AlertTriangle, Lock, Zap } from 'lucide-react';
import { useState } from 'react';

export default function Rules() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />

      <div className="flex-1 lg:ml-[280px] w-full pt-16 lg:pt-0 p-4 md:p-10">
        <div className="max-w-4xl mx-auto">
          
          <div className="text-center mb-12">
            <h1 className="text-4xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-red-800">
              Terms & Rules
            </h1>
            <p className="text-gray-400">Please read our rules carefully before using the API services.</p>
          </div>

          <div className="space-y-6">
            {/* Rule 1 */}
            <div className="glass-panel p-6 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-red-500/20 p-2 rounded-lg"><Zap className="text-red-500" /></div>
                <h2 className="text-xl font-bold">1. Free Requests, Activation & Expiry</h2>
              </div>
              <ul className="list-disc list-inside text-gray-300 space-y-2 text-sm">
                <li>New accounts get <b>150 free requests</b> on registration. These also expire after 3 days.</li>
                <li>On the <b>Free Requests</b> page, open both sponsor links and stay on each page for at least <b>5 seconds</b>. If you come back earlier, the task is not counted.</li>
                <li>After both sponsors are completed you can claim <b>1,000 free requests</b> once every 24 hours, and use the Lucky Spin once a day.</li>
                <li>Every claimed batch of requests <b>expires automatically 3 days after it is claimed</b>. Any unused requests in that batch are removed.</li>
                <li>Your account stays <b>active for 3 days</b> after each daily claim. Come back and claim again to stay active.</li>
                <li>Active accounts can keep claiming every day with <b>no overall limit</b>, so regular users can get unlimited free requests.</li>
                <li>Requests you <b>purchase</b> or receive from the admin never expire. Free requests are always used first.</li>
              </ul>
            </div>

            {/* Rule 2 */}
            <div className="glass-panel p-6 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-orange-500/20 p-2 rounded-lg"><AlertTriangle className="text-orange-500" /></div>
                <h2 className="text-xl font-bold">2. API Usage & Rate Limits</h2>
              </div>
              <ul className="list-disc list-inside text-gray-300 space-y-2 text-sm">
                <li>Maximum API requests are limited to <b>60 requests per minute</b>.</li>
                <li>Spamming, DDoS attacks, or automated scraping will result in immediate IP ban and account termination.</li>
                <li>We are not responsible for any data loss or interruptions caused by third-party providers.</li>
                <li>The <b>18+ category</b> (when available) is only for users who confirm they are 18 or older. Never share it with, or build bots that serve it to, minors or public groups where minors may be present. You are responsible for following the laws where you live.</li>
              </ul>
            </div>

            {/* Rule 3 */}
            <div className="glass-panel p-6 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-green-500/20 p-2 rounded-lg"><Lock className="text-green-500" /></div>
                <h2 className="text-xl font-bold">3. Referral & Abuse Policy</h2>
              </div>
              <ul className="list-disc list-inside text-gray-300 space-y-2 text-sm">
                <li>You earn 20 requests per valid referral.</li>
                <li>Creating multiple accounts from the <b>same IP address</b> or browser is strictly prohibited.</li>
                <li>If our system detects multiple accounts from the same device, your account will be marked as <b>"Suspicious"</b> and referral rewards will be blocked.</li>
              </ul>
            </div>

            {/* Rule 4 */}
            <div className="glass-panel p-6 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-blue-500/20 p-2 rounded-lg"><Shield className="text-blue-500" /></div>
                <h2 className="text-xl font-bold">4. Privacy & Data Security</h2>
              </div>
              <ul className="list-disc list-inside text-gray-300 space-y-2 text-sm">
                <li>Your API keys are encrypted using AES-256 encryption before being saved to our database.</li>
                <li>We do not store or share your personal data with any third parties.</li>
                <li>Never share your API key with anyone. If you suspect your key is leaked, use the "Rotate Key" button in your dashboard immediately.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
