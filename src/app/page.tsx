import ProductListSec from "@/components/common/ProductListSec";
import HeroBanner, { BannerSlide } from "@/components/homepage/Header";
import CategoriesSec, { getCategories } from "@/components/homepage/CategoriesSec";
import { Product } from "@/types/product.types";
import { variantPricing } from "@/lib/pricing";
import { isProductSoldOut } from "@/lib/stock";

// Rendered on every request so the homepage always shows the latest banner
// order (and products/categories) straight from the backend, with no ISR wait.
// /api/revalidate is kept for the other cached pages.
export const dynamic = "force-dynamic";

const api = process.env.NEXT_PUBLIC_API_URL;

async function getProducts(): Promise<Product[]> {
  if (!api) return [];
  try {
    // Ask for an explicit limit: GET /api/product defaults to 10, so without
    // this the "Explore for More" carousel silently stops at the 10th product.
    const res = await fetch(`${api}/product?limit=100&view=card&hideSoldOut=1`, { cache: "no-store" });
    if (!res.ok || !res.headers.get("content-type")?.includes("application/json")) return [];
    const data = await res.json();
    if (!data.products) return [];

    // Filter here too, in case the backend is older than hideSoldOut.
    return data.products.filter((p: any) => !isProductSoldOut(p.forceSoldOut)).map((p: any) => {
      const defaultVariant =
        p.variants?.find((v: any) => v.isDefault) || p.variants?.[0];
      return {
        id: p._id,
        title: p.name,
        category: p.category?.name || "General",
        srcUrl: defaultVariant?.images?.[0] || "/images/pic1.png",
        gallery: defaultVariant?.images || [],
        ...variantPricing(defaultVariant),
        discount: { amount: 0, percentage: 0 },
        taxRate: p.taxRate ?? 0,
        rating: 4,
        soldOut: isProductSoldOut(p.forceSoldOut),
      };
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return [];
  }
}

/** Active banners for the hero; [] lets the banner fall back to its defaults. */
async function getBanners(): Promise<BannerSlide[]> {
  if (!api) return [];
  try {
    const res = await fetch(`${api}/banner`, { cache: "no-store" });
    if (!res.ok || !res.headers.get("content-type")?.includes("application/json")) return [];
    const data = await res.json();
    return Array.isArray(data.banners)
      ? data.banners
          .filter((b: BannerSlide & { order?: number }) => b.isActive)
          // Same as the backend: order 1, 2, 3... then _id (hex ObjectIds compare as strings).
          .sort(
            (a: { order?: number; _id: string }, b: { order?: number; _id: string }) =>
              (a.order ?? 0) - (b.order ?? 0) || (a._id < b._id ? -1 : a._id > b._id ? 1 : 0)
          )
      : [];
  } catch (error) {
    console.error("Error fetching banners:", error);
    return [];
  }
}

// Server component: banners, categories and products load in parallel on the
// server on every request, so the first HTML already has everything.
export default async function Home() {
  const [banners, categories, products] = await Promise.all([
    getBanners(),
    getCategories(),
    getProducts(),
  ]);

  return (
    <>
      <HeroBanner slides={banners} />
      {/* Top spacing kept small so Categories sits close under the banner;
         it still applies if CategoriesSec renders nothing and ProductListSec
         becomes the first child. */}
      <main className="mt-6 mb-[50px] sm:mt-8 sm:mb-[72px]">
        <CategoriesSec categories={categories} />
        <ProductListSec
          title="Explore for More"
          data={products}
          viewAllLink="/shop#new-arrivals"
        />
        <div className="max-w-frame mx-auto px-4 xl:px-0">
          <hr className="h-[1px] border-t-black/10 my-10 sm:my-16" />
        </div>
      </main>
    </>
  );
}
