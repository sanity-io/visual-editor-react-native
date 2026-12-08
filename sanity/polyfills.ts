// Polyfills that let `client.live.events()` (and `client.listen()`) from
// `@sanity/client` 8.x run on React Native.
//
// Version 8 streams live events with the `eventsource` package, which needs
// the `Event`, `EventTarget` and `MessageEvent` globals. Hermes has no
// `MessageEvent`, and React Native 0.85 and older have no `Event` or
// `EventTarget` either. Without these polyfills, `client.live.events()` throws
// "Server-sent events ... are not supported in this environment", and
// `useLiveQuery` logs a warning while the app keeps showing the first result.
//
// `eventsource` also needs a `fetch` whose response body streams. React
// Native's own `fetch` does on iOS and Android (tested on 0.85.3), so it's
// left alone.
//
// Fetching content with `client.fetch` works without any of this.
//
// Import this file before anything else in `app/_layout.tsx`.

// Adds `Event` and `EventTarget` only where they're missing.
import 'event-target-polyfill';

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
