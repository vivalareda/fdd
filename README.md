# fdd

Silly project that plays an overlay video when a test fails.

Add this to your Vitest setup:

```ts
import net from "node:net";
import { afterEach } from "vitest";

afterEach((ctx) => {
  if (ctx.task.result?.state !== "fail") return;

  const socket = net.connect(9999, "127.0.0.1", () => {
    socket.end("play");
  });
});
```
