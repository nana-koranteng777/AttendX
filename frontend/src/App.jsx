import { useEffect, useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import SplashScreen from './components/SplashScreen';
import { subscribeToLoading } from './services/loading';

function App() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [requestLoading, setRequestLoading] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setInitialLoading(false), 1600);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => subscribeToLoading(setRequestLoading), []);

  return (
    <BrowserRouter>
      <AppRoutes />
      {(initialLoading || requestLoading) && <SplashScreen />}
    </BrowserRouter>
  );
}

export default App;
