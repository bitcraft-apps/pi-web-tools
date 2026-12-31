// Minimal `ExtensionToolContext` stub for unit tests of tool `execute()`
// bodies that never read from the context. A faithful context would be a
// large pile of unused fakes. The `Proxy` throws on any `ctx.foo` read so a
// future tool body that starts reading the context fails with the property
// name instead of `TypeError: Cannot read properties of undefined`.
//
// The single `as unknown as ExtensionToolContext` assertion lives here
// instead of a `{} as any` at every call site.

import type { ExtensionToolContext } from "@earendil-works/pi-coding-agent";

export function stubExtensionContext(): ExtensionToolContext {
  const stub = new Proxy(
    {},
    {
      get(_t, prop) {
        // Symbol reads (Symbol.toPrimitive, Symbol.iterator, Symbol.asyncIterator,
        // `then` is a string but commonly probed by await, util.inspect.custom, etc.)
        // are typically engine/runtime probes — not the tool body actually trying to
        // use a context property. Returning `undefined` keeps the loud-failure
        // behavior for real `ctx.foo` reads while not derailing String(ctx),
        // util.inspect, or accidental `await ctx` with a misleading error.
        if (typeof prop === "symbol" || prop === "then") return undefined;
        throw new Error(
          `stubExtensionContext: tool under test unexpectedly read ctx.${prop}; ` +
            `provide a real fixture for this property or move the assertion out of execute()`,
        );
      },
    },
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- intentional: see file header. Centralized stub for tools whose execute() never reads ctx.
  ) as unknown as ExtensionToolContext;
  return stub;
}
