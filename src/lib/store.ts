import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { persistReducer, persistStore } from "redux-persist";
import storage from "@/components/storage";
import productsReducer from "./features/products/productsSlice";
import cartsReducer from "./features/carts/cartsSlice";
import filtersReducer from "./features/filters/filtersSlice";
import searchReducer from "./features/search/searchSlice";

const persistConfig = {
  key: "root",
  storage,
  version: 1,
  whitelist: ["carts"],
};

const rootReducer = combineReducers({
  products: productsReducer,
  carts: cartsReducer,
  filters: filtersReducer,
  search: searchReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

// Single shared store instance — created once for the whole app
export const store = configureStore({
  reducer: persistedReducer,
  devTools: process.env.NODE_ENV !== "production",
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
});

// Manual: Providers starts rehydration after the first render, so the server
// HTML and the first client render match (empty cart) and the page no longer
// has to wait for localStorage before it can show anything.
export const persistor = persistStore(store, {
  manualPersist: true,
} as Parameters<typeof persistStore>[1]);

export type AppStore = typeof store;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
