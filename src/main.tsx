import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/creepster';
import '@fontsource/mountains-of-christmas/700.css';
import '@fontsource/cinzel-decorative/700.css';
import '@fontsource/fredoka/600.css';
import '@fontsource/fredoka/700.css';
import './styles.css';
import { loadContent } from './data/contentStore';
import { HostApp } from './host/HostApp';
import { useAppState } from './state/store';
import { eventTitle, themeOf } from './theme/themes';
import { TvApp } from './tv/TvApp';

function useHash() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const onChange = () => setHash(location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash;
}

function App() {
  const hash = useHash();
  const isTv = hash === '#/tv';
  const s = useAppState();
  const theme = themeOf(s).id;
  const title = eventTitle(s);
  // Thema gilt für Steuerung und TV gleichermaßen (Farben + Schrift über [data-theme] in styles.css).
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    document.title = `${title} – ${isTv ? 'TV' : 'Steuerung'}`;
  }, [isTv, title]);
  return isTv ? <TvApp /> : <HostApp />;
}

// Inhalte (Fragen, Bilder …) zuerst laden, damit jede Ansicht sofort den gespeicherten Stand zeigt.
void loadContent().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
});
