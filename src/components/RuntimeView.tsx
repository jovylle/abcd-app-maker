import type { LoadedProject } from '@/lib/types';

interface RuntimeViewProps {
  project: LoadedProject;
  onClose: () => void;
}

export function RuntimeView({ project, onClose }: RuntimeViewProps) {
  return (
    <div className="runtime">
      <header className="runtime__bar">
        <button type="button" className="runtime__back" onClick={onClose} aria-label="Close app">
          ←
        </button>
        <div className="runtime__meta">
          {project.iconUri ? (
            <img className="runtime__icon" src={project.iconUri} alt="" />
          ) : (
            <div className="runtime__icon runtime__icon--placeholder" aria-hidden>
              {project.manifest.name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div>
            <strong>{project.manifest.name}</strong>
            <span className="runtime__version">v{project.manifest.version}</span>
          </div>
        </div>
      </header>
      <iframe
        className="runtime__frame"
        src={project.entryUri}
        title={project.manifest.name}
        sandbox="allow-scripts allow-forms allow-modals allow-popups"
      />
    </div>
  );
}
