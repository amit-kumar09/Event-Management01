import React, {createContext, useCallback, useContext, useEffect, useState} from 'react';
import {api, setMemoryAuthToken} from '../lib/api.ts';
import type {User, WebsiteSettings} from '../types.ts';

type Language = 'en' | 'hi';

interface AppContextValue {
  user: User | null;
  authLoading: boolean;
  settings: WebsiteSettings | null;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (en: string, hi?: string) => string;
  setAuthSession: (user: User | null, token?: string | null) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  refreshSettings: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const DEFAULT_SETTINGS: WebsiteSettings = {
  id: 1,
  businessName: 'S.K Tent House',
  ownerName: 'चन्द्रभान निषाद (ChandraBhan Nishad)',
  mobile: '7016948282',
  alternateMobile: '9265079958',
  whatsappNumber: '917016948282',
  email: 'sktenthouse.sultanpur@gmail.com',
  address: 'Khampur Bijhuri, Sultanpur, Uttar Pradesh, India',
  googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Khampur+Bijhuri+Sultanpur+Uttar+Pradesh+India',
  logoUrl: '',
  heroBannerUrl: '/src/assets/images/hero_royal_wedding_tent_1797518311732.jpg',
  heroTitle: 'Grand Wedding Tents, Jaimala Stages & Royal Illumination',
  heroTitleHi: 'शाही वेडिंग टेंट, जयमाला स्टेज और भव्य लाइट सजावट',
  heroSubtitle: 'Trusted wedding tent house, floral mandap, and lighting arrangements in Khampur Bijhuri, Sultanpur.',
  heroSubtitleHi: 'खामपुर बिझुरी, सुल्तानपुर में शादी टेंट हाउस, पुष्प मंडप और आकर्षक लाइट डेकोरेशन की विश्वसनीय सेवा।',
  aboutText:
    'S.K Tent House, led by ChandraBhan Nishad in Khampur Bijhuri, Sultanpur, provides complete wedding tent setups, custom Jaimala stages, mandap decoration, illumination, and event seating for families across the region.',
  aboutTextHi:
    'खामपुर बिझुरी, सुल्तानपुर में चन्द्रभान निषाद द्वारा संचालित एस.के टेंट हाउस शादी-विवाह, जयमाला स्टेज, मंडप, फूल व लाइट सजावट और सभी पारिवारिक आयोजनों के लिए संपूर्ण व्यवस्था प्रदान करता है।',
  facebookUrl: '',
  instagramUrl: '',
  youtubeUrl: '',
};

export function AppProvider({children}: {children: React.ReactNode}) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [settings, setSettings] = useState<WebsiteSettings | null>(DEFAULT_SETTINGS);
  const [language, setLanguage] = useState<Language>('en');

  const refreshSettings = useCallback(async () => {
    try {
      const res = await api.get<{settings: WebsiteSettings}>('/settings');
      if (res.data?.settings) {
        setSettings(res.data.settings);
      }
    } catch {
      // Keep default fallback settings if offline
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get<{user: User}>('/auth/me');
      setUser(res.data.user);
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
    refreshUser();
  }, [refreshSettings, refreshUser]);

  const setAuthSession = useCallback((nextUser: User | null, token?: string | null) => {
    if (token !== undefined) {
      setMemoryAuthToken(token);
    }
    setUser(nextUser);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    setMemoryAuthToken(null);
    setUser(null);
  }, []);

  const t = useCallback(
    (en: string, hi?: string) => {
      if (language === 'hi' && hi && hi.trim().length > 0) return hi;
      return en;
    },
    [language]
  );

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        settings,
        language,
        setLanguage,
        t,
        setAuthSession,
        logout,
        refreshUser,
        refreshSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}
