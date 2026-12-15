"use client";

import React, { useEffect } from "react";
import { Provider } from "react-redux";
import { store, persistor } from "../lib/store";
import { replaceCart } from "../lib/features/carts/cartsSlice";

// No PersistGate: with loading={null} it rendered nothing on the server, so
// every page shipped an empty <body> and stayed blank until JS hydrated and
// the cart was read from localStorage. The saved cart is restored right after
// mount instead; cart UI waits for useHydrated() (and the cart page also for
// `_persist.rehydrated`) so its first render matches the server HTML.
const Providers = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => {
    persistor.persist();

    // Another tab saved the cart: take it, so the badge and /cart here don't
    // keep showing what this tab last knew. (Only other tabs fire `storage`.)
    const onStorage = (e: StorageEvent) => {
      if (e.key !== "persist:root" || !e.newValue) return;
      try {
        const carts = JSON.parse(JSON.parse(e.newValue).carts);
        store.dispatch(replaceCart(carts?.cart ?? null));
      } catch {
        // Unreadable entry — keep this tab's cart.
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return <Provider store={store}>{children}</Provider>;
};

export default Providers;
