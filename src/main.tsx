import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/creepster';
import './styles.css';
import { loadContent } from './data/contentStore';
import { HostApp } from './host/HostApp';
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
  useEffect(() => {
    document.title = isTv ? 'Spieleabend – TV' : 'Spieleabend – Steuerung';
  }, [isTv]);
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
