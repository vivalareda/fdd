import net from "node:net";
import path from "node:path";
import {
  app,
  BrowserWindow,
  ipcMain,
  Menu,
  nativeImage,
  screen,
  Tray,
} from "electron";
import started from "electron-squirrel-startup";

const playbackState = { selected: "output.webm" };

const createTray = () => {

  const buildMenu = () =>
    Menu.buildFromTemplate([
      {
        label: "Dead",
        type: "radio",
        checked: playbackState.selected === "output.webm",
        click: () => {
          playbackState.selected = "output.webm";
          t.setContextMenu(buildMenu());
        },
      },
      {
        label: "Tung Tung Tung Sahur",
        type: "radio",
        checked: playbackState.selected === "tung-tung-out.webm",
        click: () => {
          playbackState.selected = "tung-tung-out.webm";
          t.setContextMenu(buildMenu());
        },
      },
      { type: "separator" },
      { label: "Quit", click: () => app.quit() },
    ]);

  const t = new Tray(nativeImage.createEmpty());
  t.setTitle("🎬");
  t.setContextMenu(buildMenu());
};

const createIPCServer = (mainWindow: BrowserWindow) => {
  const server = net.createServer((socket) => {
    socket.on("data", (data) => {
      const msg = data.toString().trim();
      if (msg === "play" && !mainWindow.isDestroyed()) {
        mainWindow.show();
        mainWindow.webContents.send("play-video", playbackState.selected);
      }
    });
  });

  server.listen(9999, "127.0.0.1");
  app.on("quit", () => server.close());
};

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");
app.commandLine.appendSwitch("disable-features", "MediaSessionService");
app.commandLine.appendSwitch("enable-features", "OverlayScrollbar");

const createWindow = () => {
  const { width, height } = screen.getPrimaryDisplay().bounds;
  const mainWindow = new BrowserWindow({
    width,
    height,
    x: 0,
    y: 0,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    hasShadow: false,
    resizable: false,
    fullscreenable: false,
    backgroundColor: "#00000000",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      autoplayPolicy: "no-user-gesture-required",
    },
  });

  mainWindow.setWindowButtonVisibility(false);
  mainWindow.hide();

  createIPCServer(mainWindow);
  createTray();

  ipcMain.on("video-ended", () => {
    mainWindow.hide();
  });

  mainWindow.setAlwaysOnTop(true, "screen-saver");
  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  mainWindow.setContentProtection(false);

  // and load the index.html of the app.
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }

  // Open the DevTools.
  // mainWindow.webContents.openDevTools();
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.on("ready", createWindow);

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
