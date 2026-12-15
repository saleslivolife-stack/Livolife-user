import { compareArrays } from "@/lib/utils";
import { Discount } from "@/types/product.types";
import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export type RemoveCartItem = {
  id: number;
  attributes: string[];
};

export type CartItem = {
  id: number;
  name: string;
  srcUrl: string;
  price: number;
  /** Actual price before the offer, for the strike-through; display only. */
  originalPrice?: number;
  attributes: string[];
  discount: Discount;
  /** GST percentage captured when the item was added. */
  taxRate?: number;
  quantity: number;
};

export type LinePrice = {
  id: number;
  attributes: string[];
  price: number;
  originalPrice?: number;
  taxRate: number;
};

export type Cart = {
  items: CartItem[];
  totalQuantities: number;
};

// Define a type for the slice state
interface CartsState {
  cart: Cart | null;
}

// Define the initial state using that type
const initialState: CartsState = {
  cart: null,
};

const sameLine = (item: CartItem, id: number, attributes: string[]) =>
  item.id === id && compareArrays(item.attributes, attributes);

/**
 * Every total is re-derived from the items after each change. The old running
 * totals were added/subtracted per action and drifted out of step with the
 * lines (and with each other), which is why the cart looked stale.
 */
const settle = (state: CartsState, items: CartItem[]) => {
  const live = items.filter((item) => item.quantity > 0);
  state.cart = {
    items: live,
    totalQuantities: live.reduce((sum, item) => sum + item.quantity, 0),
  };
};

export const cartsSlice = createSlice({
  name: "carts",
  // `createSlice` will infer the state type from the `initialState` argument
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const { id, attributes, quantity } = action.payload;
      const items = state.cart?.items ?? [];
      settle(
        state,
        items.some((item) => sameLine(item, id, attributes))
          ? items.map((item) =>
              sameLine(item, id, attributes)
                ? { ...item, quantity: item.quantity + quantity }
                : item
            )
          : [...items, action.payload]
      );
    },
    removeCartItem: (state, action: PayloadAction<RemoveCartItem>) => {
      if (!state.cart) return;
      const { id, attributes } = action.payload;
      settle(
        state,
        state.cart.items.map((item) =>
          sameLine(item, id, attributes)
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
      );
    },
    remove: (
      state,
      action: PayloadAction<RemoveCartItem & { quantity: number }>
    ) => {
      if (!state.cart) return;
      const { id, attributes } = action.payload;
      settle(
        state,
        state.cart.items.filter((item) => !sameLine(item, id, attributes))
      );
    },
    /** Live price/GST per line, so a price changed in admin reaches the cart. */
    syncPrices: (state, action: PayloadAction<LinePrice[]>) => {
      if (!state.cart) return;
      settle(
        state,
        state.cart.items.map((item) => {
          const fresh = action.payload.find((p) =>
            sameLine(item, p.id, p.attributes)
          );
          return fresh
            ? {
                ...item,
                price: fresh.price,
                originalPrice: fresh.originalPrice,
                taxRate: fresh.taxRate,
              }
            : item;
        })
      );
    },
    /** The cart as another tab just saved it. */
    replaceCart: (state, action: PayloadAction<Cart | null>) => {
      settle(state, action.payload?.items ?? []);
    },
  },
});

export const { addToCart, removeCartItem, remove, syncPrices, replaceCart } =
  cartsSlice.actions;

/** Sum of the lines before GST — tax-exclusive, like every listed price. */
export const cartSubtotal = (cart: Cart | null): number =>
  cart ? cart.items.reduce((sum, item) => sum + netUnitPrice(item) * item.quantity, 0) : 0;

/** Total item count for the badge, derived from the lines themselves. */
export const cartCount = (cart: Cart | null): number =>
  cart ? cart.items.reduce((sum, item) => sum + item.quantity, 0) : 0;

/**
 * Unit price after any discount — the base GST applies to. Mirrors what the
 * cart line actually prints, so the tax always matches the price beside it.
 */
export const netUnitPrice = (item: CartItem): number =>
  item.discount.percentage > 0
    ? Math.round(item.price - (item.price * item.discount.percentage) / 100)
    : item.discount.amount > 0
    ? item.price - item.discount.amount
    : item.price;

/** GST on one cart line, across its full quantity. */
export const itemTax = (item: CartItem): number =>
  (netUnitPrice(item) * item.quantity * (item.taxRate ?? 0)) / 100;

/**
 * Total GST for the cart. Derived from the items on every render rather than
 * accumulated into state — the running totals here are updated incrementally,
 * and a tax accumulator would drift out of step with them on edge cases.
 */
export const cartTax = (cart: Cart | null): number =>
  cart ? cart.items.reduce((sum, item) => sum + itemTax(item), 0) : 0;

export default cartsSlice.reducer;
