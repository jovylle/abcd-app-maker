import { useCallback, useEffect, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { HomeScreen } from './components/HomeScreen';
import { RuntimeView } from './components/RuntimeView';
import { formatRuntimeError, openAbcdFromUrl, pickAndOpenAbcdFile } from './lib/openAbcdFile';
import type { LoadedProject } from './lib/types';
import './App.css';

export default function App() {
  const [project, setProject] = useState<LoadedProject | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openProject = useCallback(async (loader: () => Promise<LoadedProject>) => {
    setBusy(true);
    setError(null);
    try {
      const loaded = await loader();
      setProject(loaded);
    } catch (err) {
      setError(formatRuntimeError(err));
    } finally {
      setBusy(false);
    }
  }, []);

  const handleOpenFile = useCallback(() => {
    void openProject(pickAndOpenAbcdFile);
  }, [openProject]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const handleUrl = (url: string) => {
      const lower = url.toLowerCase();
      if (!lower.includes('.abcd') && !lower.includes('application/zip')) return;
      void openProject(() => openAbcdFromUrl(url));
    };

    void CapApp.getLaunchUrl().then((launch) => {
      if (launch?.url) handleUrl(launch.url);
    });

    const listener = CapApp.addListener('appUrlOpen', (event) => {
      if (event.url) handleUrl(event.url);
    });

    return () => {
      void listener.then((handle) => handle.remove());
    };
  }, [openProject]);

  if (project) {
    return <RuntimeView project={project} onClose={() => setProject(null)} />;
  }

  return <HomeScreen busy={busy} error={error} onOpenFile={handleOpenFile} />;
}
