"use client";

import React, { useEffect } from "react";
import { Provider } from "react-redux";
import { store, persistor } from "../lib/store";

// No PersistGate: with loading={null} it rendered nothing on the server, so
// every page shipped an empty <body> and stayed blank until JS hydrated and
// the cart was read from localStorage. The saved cart is restored right after
// mount instead; pages that depend on it check `_persist.rehydrated`.
const Providers = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => {
    persistor.persist();
  }, []);

  return <Provider store={store}>{children}</Provider>;
};

export default Providers;
