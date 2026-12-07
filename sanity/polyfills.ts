// Polyfills that let `client.live.events()` (and `client.listen()`) from
// `@sanity/client` 8.x run on React Native.
//
// Version 8 streams live events with the `eventsource` package, which needs
// the `Event`, `EventTarget` and `MessageEvent` globals and a `fetch` whose
// response body streams. Hermes has no `MessageEvent`, React Native 0.85 and
// older have no `Event` or `EventTarget`, and React Native's built-in `fetch`
// isn't guaranteed to stream. Without these polyfills, the first live query
// throws "Server-sent events ... are not supported in this environment".
//
// Fetching content with `client.fetch` works without them.
//
// Import this file before anything else in `app/_layout.tsx`.

// Adds `Event` and `EventTarget` only where they're missing.
import 'event-target-polyfill';
import { fetch as expoFetch } from 'expo/fetch';
import { Platform } from 'react-native';

const globals = globalThis as any;

// Hermes has no `MessageEvent` on any current React Native version. This
// covers the fields the client reads from each event.
if (typeof globals.MessageEvent === 'undefined') {
  globals.MessageEvent = class MessageEvent extends Event {
    data: unknown;
    lastEventId: string;
    origin: string;

    constructor(
      type: string,
      init: { data?: unknown; lastEventId?: string; origin?: string } = {},
    ) {
      super(type);
      this.data = init.data ?? null;
      this.lastEventId = init.lastEventId ?? '';
      this.origin = init.origin ?? '';
    }
  };
}

// The live event stream needs a `fetch` that streams the response body.
// `expo/fetch` does. This replaces `fetch` for every request in the native
// app, not only Sanity's. Browsers already stream, so the web build keeps its
// own `fetch`.
if (Platform.OS !== 'web') {
  globals.fetch = expoFetch;
}
