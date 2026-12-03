// Stock rule shared by every product view:
// a variant with sizes is stocked per size (sum of its sizes), otherwise by
// its own `stock`. Negative/invalid values count as 0.

type SizeLike = { size?: string; stock?: number | null };
type VariantLike = {
  stock?: number | null;
  sizesArray?: SizeLike[] | null;
  sizes?: SizeLike[] | null;
};

const qty = (n: unknown) => {
  const v = Number(n);
  return Number.isFinite(v) && v > 0 ? v : 0;
};

const sizesOf = (v: VariantLike) => v.sizesArray ?? v.sizes ?? [];

export function variantStock(v: VariantLike): number {
  const sizes = sizesOf(v);
  return sizes.length > 0
    ? sizes.reduce((sum, s) => sum + qty(s.stock), 0)
    : qty(v.stock);
}

/** Sold out when the admin forced it, or when nothing is left in stock. */
export function isProductSoldOut(
  variants?: VariantLike[] | null,
  forceSoldOut?: boolean | null
): boolean {
  return forceSoldOut === true || !variants?.length || variants.every((v) => variantStock(v) <= 0);
}

/** Stock for what the shopper has picked: the chosen size, else the variant. */
export function selectionStock(
  variant?: VariantLike | null,
  size?: string | null
): number {
  if (!variant) return 0;
  const sizes = sizesOf(variant);
  if (sizes.length === 0) return qty(variant.stock);
  if (!size) return 0;
  return qty(sizes.find((s) => s.size === size)?.stock);
}
