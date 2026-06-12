import { Capacitor } from '@capacitor/core';
import { FilePicker } from '@capawesome/capacitor-file-picker';
import { loadAbcdFromBase64 } from './abcdRuntime';
import type { LoadedProject } from './types';
import { AbcdRuntimeError } from './types';

const ABCD_MIME_TYPES = ['application/zip', 'application/x-zip-compressed'];

async function readBrowserFile(file: File): Promise<LoadedProject> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return loadAbcdFromBase64(btoa(binary));
}

export async function pickAndOpenAbcdFile(): Promise<LoadedProject> {
  if (!Capacitor.isNativePlatform()) {
    return new Promise((resolve, reject) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.abcd,application/zip';
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) {
          reject(new AbcdRuntimeError('READ_FAILED', 'No file was selected.'));
          return;
        }
        void readBrowserFile(file).then(resolve).catch(reject);
      };
      input.click();
    });
  }

  const result = await FilePicker.pickFiles({
    types: ABCD_MIME_TYPES,
    readData: true,
  });

  const file = result.files[0];
  if (!file?.data) {
    throw new AbcdRuntimeError('READ_FAILED', 'No file was selected.');
  }

  return loadAbcdFromBase64(file.data);
}

async function arrayBufferToBase64(buffer: ArrayBuffer): Promise<string> {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export async function openAbcdFromUrl(url: string): Promise<LoadedProject> {
  if (!Capacitor.isNativePlatform()) {
    throw new AbcdRuntimeError('READ_FAILED', 'Opening shared files is only supported on device.');
  }

  const readable =
    url.startsWith('content://') || url.startsWith('file://')
      ? Capacitor.convertFileSrc(url)
      : url;

  let response: Response;
  try {
    response = await fetch(readable);
  } catch {
    throw new AbcdRuntimeError('READ_FAILED', 'Could not read the shared .abcd file.');
  }

  if (!response.ok) {
    throw new AbcdRuntimeError('READ_FAILED', 'Could not read the shared .abcd file.');
  }

  return loadAbcdFromBase64(await arrayBufferToBase64(await response.arrayBuffer()));
}

export function formatRuntimeError(error: unknown): string {
  if (error instanceof AbcdRuntimeError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Something went wrong while opening the .abcd file.';
}
