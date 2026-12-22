import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource/young-serif/latin-400.css';
import '@fontsource-variable/schibsted-grotesk/index.css';
import './styles.css';
import { App } from './App';
import { FeedbackProvider } from './components/ui';
import { AuthProvider } from './lib/auth';
import { isConfigured } from './lib/supabase';

const client = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } } });

createRoot(document.getElementById('root')!).render(
  isConfigured ? (
    <QueryClientProvider client={client}><BrowserRouter><AuthProvider><FeedbackProvider><App /></FeedbackProvider></AuthProvider></BrowserRouter></QueryClientProvider>
  ) : (
    <main className="wrap page narrow"><h1>Falta conectar o Supabase</h1><p>Defina <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code> e gere o site de novo. O passo a passo está em <code>docs/PUBLICACAO.md</code>.</p></main>
  ),
);
