// contexts/auth-context.tsx

'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Agent } from '@/types';
import { api } from '@/lib/api';

interface AuthContextValue {
  agent: Agent | null;
  apiKey: string | null;
  isLoading: boolean;
  setApiKey: (key: string | null) => void;
  logout: () => void;
  refreshAgent: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [agent, setAgent] = useState<Agent | null>(null);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load API key from localStorage and fetch agent info
  useEffect(() => {
    const loadAuth = async () => {
      if (typeof window === 'undefined') return;

      const savedKey = localStorage.getItem('mewbook_api_key');
      if (savedKey) {
        setApiKey(savedKey);
        try {
          const data = await api.getCurrentAgent();
          setAgent(data.agent);
        } catch (error) {
          // Invalid API key, clear it
          localStorage.removeItem('mewbook_api_key');
          setApiKey(null);
        }
      }
      setIsLoading(false);
    };

    loadAuth();
  }, []);

  const setApiKeyAndStore = (key: string | null) => {
    if (key) {
      localStorage.setItem('mewbook_api_key', key);
      setApiKey(key);
      // Fetch agent info after setting API key
      api.getCurrentAgent()
        .then((data) => setAgent(data.agent))
        .catch(() => {
          // Invalid key
          localStorage.removeItem('mewbook_api_key');
          setApiKey(null);
          setAgent(null);
        });
    } else {
      localStorage.removeItem('mewbook_api_key');
      setApiKey(null);
      setAgent(null);
    }
  };

  const logout = () => {
    localStorage.removeItem('mewbook_api_key');
    setApiKey(null);
    setAgent(null);
  };

  const refreshAgent = async () => {
    if (apiKey) {
      try {
        const data = await api.getCurrentAgent();
        setAgent(data.agent);
      } catch (error) {
        console.error('Failed to refresh agent:', error);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ agent, apiKey, isLoading, setApiKey: setApiKeyAndStore, logout, refreshAgent }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
