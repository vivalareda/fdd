export {};

declare global {
  interface Window {
    electronAPI: {
      videoEnded: () => void;
      onPlay: (cb: (fileName: string) => void) => void;
    };
  }
}
