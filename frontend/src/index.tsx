import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { AuthProvider } from './contexts/AuthContext';
import './index.css';
import { avisarSesionVencida } from './utils/auth';
import { ErrorApi } from './utils/errorApi';

const siVencio = (error: Error) => {
  if (error instanceof ErrorApi && error.status === 401) avisarSesionVencida();
};

const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: siVencio }),
  mutationCache: new MutationCache({ onError: siVencio }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Los errores 4xx no se arreglan reintentando.
      retry: (intentos, error) => !(error instanceof ErrorApi && error.status >= 400 && error.status < 500) && intentos < 2,
    },
  },
});

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
);
