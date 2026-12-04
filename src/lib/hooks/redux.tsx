import { useSyncExternalStore } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import type { RootState, AppDispatch, AppStore } from "../store";

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppStore = useStore.withTypes<AppStore>();

const noopSubscribe = () => () => {};

/**
 * false while React hydrates server HTML, true afterwards (and straight away on
 * client-side navigation). The cart is restored from localStorage, which the
 * server can't see, and that restore can land before a section hydrates; any UI
 * built from the cart must wait for this so its first render matches the
 * server's empty-cart HTML (otherwise React error #418).
 */
export const useHydrated = () =>
  useSyncExternalStore(noopSubscribe, () => true, () => false);
