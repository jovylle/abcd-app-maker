import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { unzipSync } from 'fflate';
import type { AbcdManifest, LoadedProject } from './types';
import { AbcdRuntimeError } from './types';

const PROJECTS_DIR = 'projects';

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function normalizeZipPath(path: string): string {
  return path.replace(/^\.?\//, '').replace(/\\/g, '/');
}

function parseManifest(raw: string): AbcdManifest {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new AbcdRuntimeError('INVALID_MANIFEST', 'manifest.json is not valid JSON.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new AbcdRuntimeError('INVALID_MANIFEST', 'manifest.json must be an object.');
  }

  const manifest = parsed as Partial<AbcdManifest>;
  if (!manifest.name || typeof manifest.name !== 'string') {
    throw new AbcdRuntimeError('INVALID_MANIFEST', 'manifest.json requires a "name" string.');
  }
  if (!manifest.version || typeof manifest.version !== 'string') {
    throw new AbcdRuntimeError('INVALID_MANIFEST', 'manifest.json requires a "version" string.');
  }
  if (!manifest.entry || typeof manifest.entry !== 'string') {
    throw new AbcdRuntimeError('INVALID_MANIFEST', 'manifest.json requires an "entry" string.');
  }

  return {
    name: manifest.name,
    version: manifest.version,
    author: manifest.author,
    entry: normalizeZipPath(manifest.entry),
    icon: manifest.icon ? normalizeZipPath(manifest.icon) : undefined,
    description: manifest.description,
  };
}

async function writeProjectFiles(
  projectId: string,
  files: Record<string, Uint8Array>,
): Promise<void> {
  const root = `${PROJECTS_DIR}/${projectId}`;

  await Filesystem.mkdir({
    path: root,
    directory: Directory.Data,
    recursive: true,
  });

  for (const [relativePath, content] of Object.entries(files)) {
    const filePath = `${root}/${relativePath}`;
    const slash = filePath.lastIndexOf('/');
    if (slash > 0) {
      await Filesystem.mkdir({
        path: filePath.slice(0, slash),
        directory: Directory.Data,
        recursive: true,
      });
    }

    await Filesystem.writeFile({
      path: filePath,
      directory: Directory.Data,
      data: uint8ArrayToBase64(content),
    });
  }
}

async function readTextFile(projectId: string, relativePath: string): Promise<string> {
  const result = await Filesystem.readFile({
    path: `${PROJECTS_DIR}/${projectId}/${relativePath}`,
    directory: Directory.Data,
    encoding: Encoding.UTF8,
  });
  return typeof result.data === 'string' ? result.data : '';
}

function toWebUri(nativePath: string): string {
  return Capacitor.convertFileSrc(nativePath);
}

async function resolveNativePath(projectId: string, relativePath: string): Promise<string> {
  const result = await Filesystem.getUri({
    path: `${PROJECTS_DIR}/${projectId}/${relativePath}`,
    directory: Directory.Data,
  });
  return result.uri;
}

export function createProjectId(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32);
  return `${slug || 'app'}-${Date.now()}`;
}

export async function loadAbcdFromBase64(base64: string, projectId?: string): Promise<LoadedProject> {
  let archive: Uint8Array;
  try {
    archive = base64ToUint8Array(base64);
  } catch {
    throw new AbcdRuntimeError('INVALID_FILE', 'Could not read the .abcd file.');
  }

  let unzipped: Record<string, Uint8Array>;
  try {
    unzipped = unzipSync(archive);
  } catch {
    throw new AbcdRuntimeError('UNZIP_FAILED', 'The .abcd file is not a valid zip archive.');
  }

  const files: Record<string, Uint8Array> = {};
  for (const [path, content] of Object.entries(unzipped)) {
    const normalized = normalizeZipPath(path);
    if (!normalized || normalized.endsWith('/')) continue;
    files[normalized] = content;
  }

  if (!files['manifest.json']) {
    throw new AbcdRuntimeError('MISSING_MANIFEST', 'This .abcd bundle is missing manifest.json.');
  }

  let manifest: AbcdManifest;
  try {
    manifest = parseManifest(new TextDecoder().decode(files['manifest.json']));
  } catch (error) {
    if (error instanceof AbcdRuntimeError) throw error;
    throw new AbcdRuntimeError('INVALID_MANIFEST', 'Could not parse manifest.json.');
  }

  if (!files[manifest.entry]) {
    throw new AbcdRuntimeError(
      'MISSING_ENTRY',
      `Entry file "${manifest.entry}" was not found in the bundle.`,
    );
  }

  const id = projectId ?? createProjectId(manifest.name);
  await writeProjectFiles(id, files);

  const rootUri = await resolveNativePath(id, '');
  const entryUri = toWebUri(await resolveNativePath(id, manifest.entry));
  const iconUri =
    manifest.icon && files[manifest.icon]
      ? toWebUri(await resolveNativePath(id, manifest.icon))
      : undefined;

  return {
    id,
    manifest,
    rootUri,
    entryUri,
    iconUri,
  };
}

export async function loadAbcdFromPath(path: string): Promise<LoadedProject> {
  let result;
  try {
    result = await Filesystem.readFile({ path });
  } catch {
    throw new AbcdRuntimeError('READ_FAILED', 'Could not read the selected file.');
  }

  if (typeof result.data !== 'string') {
    throw new AbcdRuntimeError('READ_FAILED', 'Unexpected file encoding.');
  }

  return loadAbcdFromBase64(result.data);
}

export async function readManifestForProject(projectId: string): Promise<AbcdManifest> {
  const raw = await readTextFile(projectId, 'manifest.json');
  return parseManifest(raw);
}
