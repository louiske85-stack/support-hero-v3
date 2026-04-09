import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import SettingsSubTabs from '@/components/settings/SettingsSubTabs.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Copy,
  Check,
  Users,
  MousePointerClick,
  UserPlus,
  TrendingUp,
  CircleDollarSign,
  Gift,
  Share2,
  Mail,
  Twitter,
  Linkedin,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Clock,
  Wallet,
  ArrowRight,
} from 'lucide-react';
import { toast } from 'sonner';

function StatCard({ icon: Icon, label, value, sublabel, color = 'violet' }) {
  const colorClasses = {
    violet: 'bg-violet-100 text-violet-600',
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    amber: 'bg-amber-100 text-amber-600',
  };
  
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-3">
      <div className="flex items-center gap-2">
        <div className={`w-8 h-8 rounded-md flex items-center justify-center ${colorClasses[color]}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div>
          <p className="text-lg font-bold text-gray-900">{value}</p>
          <span className="text-xs text-gray-500">{label}</span>
        </div>
      </div>
    </div>
  );
}

function ReferralRow({ referral }) {
  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    active: 'bg-green-100 text-green-700',
    cancelled: 'bg-gray-100 text-gray-500',
  };
  
  const statusLabels = {
    pending: 'Ausstehend',
    active: 'Aktiv',
    cancelled: 'Abgebrochen',
  };
  
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-semibold text-xs">
          {referral.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
        </div>
        <div>
          <p className="text-xs font-medium text-gray-900">{referral.name}</p>
          <p className="text-[10px] text-gray-500">{referral.email}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs font-semibold text-gray-900">{referral.commission}€</span>
        <Badge className={`text-[10px] px-1.5 py-0.5 ${statusColors[referral.status]}`}>{statusLabels[referral.status]}</Badge>
      </div>
    </div>
  );
}

export default function Referral() {
  const [user, setUser] = useState(null);
  const [copied, setCopied] = useState(false);
  const [referralCode, setReferralCode] = useState('SH-ABC123');
  const [stats, setStats] = useState({
    clicks: 0,
    registrations: 0,
    conversions: 0,
    commission: 0,
    pendingCommission: 0,
  });
  
  const [referrals, setReferrals] = useState([
    { id: 1, name: 'Max Mustermann', email: 'm***@gmail.com', status: 'active', commission: 8.90, date: '2026-01-15' },
    { id: 2, name: 'Anna Schmidt', email: 'a***@web.de', status: 'active', commission: 8.90, date: '2026-01-20' },
    { id: 3, name: 'Peter Weber', email: 'p***@outlook.com', status: 'pending', commission: 0, date: '2026-01-28' },
  ]);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
        // Generate referral code from user email
        if (userData?.email) {
          const code = 'SH-' + userData.email.substring(0, 3).toUpperCase() + Math.random().toString(36).substring(2, 5).toUpperCase();
          setReferralCode(code);
        }
      } catch (e) {
        console.log('User not loaded');
      }
    };
    loadUser();
  }, []);

  const referralLink = `https://support-hero.de/?ref=${referralCode}`;

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('In die Zwischenablage kopiert!');
    setTimeout(() => setCopied(false), 2000);
  };

  const shareVia = (platform) => {
    const text = 'Ich nutze Support-Hero für meinen Kundenservice und bin begeistert! Probier es aus:';
    const url = referralLink;
    
    const urls = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      email: `mailto:?subject=${encodeURIComponent('Support-Hero Empfehlung')}&body=${encodeURIComponent(text + '\n\n' + url)}`,
    };
    
    window.open(urls[platform], '_blank');
  };

  const requestPayout = () => {
    if (stats.commission < 50) {
      toast.error('Mindestauszahlung: 50€');
      return;
    }
    toast.success('Auszahlungsanfrage gesendet!');
  };

  return (
    <div className="max-w-5xl space-y-8 pb-12">
      <div className="mt-4">
        <SettingsSubTabs activeKey="referral" />
      </div>

      {/* Hero Banner - Compact */}
      <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 rounded-xl p-4 text-white relative overflow-hidden">
        <div className="relative flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <Gift className="w-5 h-5" />
            <div>
              <h1 className="text-lg font-bold">Partner-Programm</h1>
              <p className="text-white/80 text-sm">10% Provision für 12 Monate</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-1.5 bg-white/10 rounded-md px-2.5 py-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span className="text-xs">10% Provision</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 rounded-md px-2.5 py-1">
              <Clock className="w-3.5 h-3.5" />
              <span className="text-xs">12 Monate</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 rounded-md px-2.5 py-1">
              <Wallet className="w-3.5 h-3.5" />
              <span className="text-xs">Ab 50€</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard icon={MousePointerClick} label="Klicks" value={stats.clicks} color="violet" />
        <StatCard icon={UserPlus} label="Registrierungen" value={stats.registrations} color="blue" />
        <StatCard icon={TrendingUp} label="Conversions" value={stats.conversions} color="green" />
        <StatCard icon={CircleDollarSign} label="Provision" value={`${stats.commission.toFixed(2)}€`} color="amber" />
        <StatCard icon={Clock} label="Ausstehend" value={`${stats.pendingCommission.toFixed(2)}€`} color="violet" />
      </div>

      {/* Referral Link Section - Compact */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Share2 className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">Dein Affiliate-Link</span>
                <code className="px-2 py-0.5 bg-violet-50 text-violet-700 rounded text-xs font-mono">
                  {referralCode}
                </code>
              </div>
              <div className="flex gap-2">
                <Input 
                  value={referralLink} 
                  readOnly 
                  className="font-mono text-xs bg-gray-50 h-9"
                />
                <Button 
                  size="sm"
                  onClick={() => copyToClipboard(referralLink)}
                  className={copied ? 'bg-green-600 hover:bg-green-600' : ''}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => shareVia('twitter')}>
                <Twitter className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => shareVia('linkedin')}>
                <Linkedin className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => shareVia('email')}>
                <Mail className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* How it Works - Compact Inline */}
      <div className="flex items-center gap-2 flex-wrap bg-gray-50 rounded-lg p-3">
        <span className="text-xs font-medium text-gray-500">So funktioniert's:</span>
        {[
          { step: 1, title: 'Link teilen', icon: Share2 },
          { step: 2, title: 'Auto-Tracking', icon: MousePointerClick },
          { step: 3, title: 'Kunde kauft', icon: UserPlus },
          { step: 4, title: 'Provision erhalten', icon: CircleDollarSign },
        ].map((item, idx) => (
          <React.Fragment key={item.step}>
            <div className="flex items-center gap-1.5 bg-white rounded-md px-2 py-1 border border-gray-200">
              <div className="w-5 h-5 rounded bg-violet-100 flex items-center justify-center">
                <item.icon className="w-3 h-3 text-violet-600" />
              </div>
              <span className="text-xs text-gray-700">{item.title}</span>
            </div>
            {idx < 3 && <ChevronRight className="w-3 h-3 text-gray-300" />}
          </React.Fragment>
        ))}
      </div>

      {/* Payout Section - Compact */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-6">
              <div>
                <p className="text-xs text-gray-500">Verfügbar</p>
                <p className="text-lg font-bold text-gray-900">{stats.commission.toFixed(2)}€</p>
              </div>
              <div className="w-px h-8 bg-gray-200" />
              <div>
                <p className="text-xs text-gray-500">Ausstehend</p>
                <p className="text-lg font-bold text-amber-600">{stats.pendingCommission.toFixed(2)}€</p>
              </div>
              <div className="w-px h-8 bg-gray-200" />
              <div className="flex-1 max-w-[200px]">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-gray-500">Bis Auszahlung</span>
                  <span className="font-medium">{stats.commission.toFixed(2)}€/50€</span>
                </div>
                <Progress value={(stats.commission / 50) * 100} className="h-1.5" />
              </div>
            </div>
            <Button 
              size="sm"
              onClick={requestPayout}
              disabled={stats.commission < 50}
              className="bg-violet-600 hover:bg-violet-700"
            >
              Auszahlen
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Referrals List - Compact */}
      <Card>
        <CardContent className="py-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">Deine Empfehlungen</span>
            </div>
            <Badge variant="outline" className="text-xs">{referrals.length}</Badge>
          </div>
          {referrals.length === 0 ? (
            <div className="text-center py-6">
              <Users className="w-6 h-6 text-gray-300 mx-auto mb-2" />
              <p className="text-xs text-gray-500">Noch keine Empfehlungen</p>
            </div>
          ) : (
            <div>
              {referrals.map((referral) => (
                <ReferralRow key={referral.id} referral={referral} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Program Terms - Compact Inline */}
      <div className="text-xs text-gray-500 flex items-center gap-4 flex-wrap">
        <span className="font-medium text-gray-600">Bedingungen:</span>
        <span className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" />10% Provision</span>
        <span className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" />12 Monate</span>
        <span className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" />30 Tage Cookie</span>
        <span className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" />Ab 50€ Auszahlung</span>
      </div>
    </div>
  );
}