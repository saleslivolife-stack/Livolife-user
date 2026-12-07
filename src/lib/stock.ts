// Sold Out is the admin's explicit switch only. Numeric stock never makes a
// product unavailable on the storefront.
export const isProductSoldOut = (forceSoldOut?: boolean | null): boolean =>
  forceSoldOut === true;
