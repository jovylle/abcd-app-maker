export interface AbcdManifest {
  name: string;
  version: string;
  author?: string;
  entry: string;
  icon?: string;
  description?: string;
}

export interface LoadedProject {
  id: string;
  manifest: AbcdManifest;
  rootUri: string;
  entryUri: string;
  iconUri?: string;
}

export type RuntimeErrorCode =
  | 'INVALID_FILE'
  | 'UNZIP_FAILED'
  | 'MISSING_MANIFEST'
  | 'INVALID_MANIFEST'
  | 'MISSING_ENTRY'
  | 'READ_FAILED';

export class AbcdRuntimeError extends Error {
  constructor(
    public readonly code: RuntimeErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'AbcdRuntimeError';
  }
}
