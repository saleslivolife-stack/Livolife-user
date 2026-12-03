import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/types/product.types";
import PriceTag from "./PriceTag";
import { cn } from "@/lib/utils";

type ProductCardProps = {
  data: Product;
  // pass true for above-the-fold cards (first row) to eagerly load
  priority?: boolean;
};

const ProductCard = ({ data, priority = false }: ProductCardProps) => {
  return (
    <Link
      href={`/shop/product/${data.id}/${data.title.split(" ").join("-")}`}
      className="flex flex-col items-start aspect-auto"
    >
      <div className="relative bg-white ring-1 ring-border rounded-[13px] lg:rounded-[20px] w-full lg:max-w-[295px] aspect-square mb-2.5 xl:mb-4 overflow-hidden">
        <Image
          src={data.srcUrl}
          fill
          sizes="(max-width: 768px) 50vw, 295px"
          className={cn(
            "object-cover transition-all duration-500",
            data.soldOut ? "opacity-60 grayscale-[40%]" : "hover:scale-110"
          )}
          alt={data.title}
          priority={priority}
          loading={priority ? "eager" : "lazy"}
        />
        {data.soldOut && (
          <span className="absolute top-2.5 left-2.5 lg:top-3.5 lg:left-3.5 rounded-full bg-primary text-primary-foreground px-3 py-1 text-[10px] lg:text-xs font-bold uppercase tracking-wide">
            Sold Out
          </span>
        )}
      </div>
      <strong className="text-black xl:text-xl">{data.title}</strong>
      <p className="text-muted-foreground text-sm xl:text-base">{data.category}</p>
      <PriceTag price={data.price} originalPrice={data.originalPrice} />
    </Link>
  );
};

// Prevent re-renders when parent re-renders but product data hasn't changed
export default React.memo(ProductCard);
