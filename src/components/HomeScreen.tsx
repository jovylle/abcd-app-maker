interface HomeScreenProps {
  busy: boolean;
  error: string | null;
  onOpenFile: () => void;
}

export function HomeScreen({ busy, error, onOpenFile }: HomeScreenProps) {
  return (
    <main className="home">
      <div className="home__hero">
        <div className="home__logo" aria-hidden>
          ab
        </div>
        <h1>abcd</h1>
        <p className="home__tagline">
          Build once. Share a <code>.abcd</code> file. Run anywhere — no servers, no deploy.
        </p>
      </div>

      <section className="home__card">
        <h2>Open a project</h2>
        <p>
          Tap any <strong>.abcd</strong> bundle from WhatsApp, Drive, or your files. abcd unpacks it
          and runs it offline.
        </p>
        <button type="button" className="home__cta" onClick={onOpenFile} disabled={busy}>
          {busy ? 'Opening…' : 'Choose .abcd file'}
        </button>
        {error ? <p className="home__error" role="alert">{error}</p> : null}
      </section>

      <footer className="home__footer">
        <span>Phase 1 — Runtime</span>
      </footer>
    </main>
  );
}
