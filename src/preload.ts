// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts
import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
  videoEnded: () => ipcRenderer.send("video-ended"),
  onPlay: (cb: (fileName: string) => void) =>
    ipcRenderer.on("play-video", (_event, fileName) => cb(fileName)),
});
