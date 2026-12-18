import localFont from "next/font/local";
import { Montserrat } from "next/font/google";

// Headings. Was a Fontspring *demo* of Integral CF, which drew a "DEMO" stamp in
// place of % ( ) — e.g. "99% Pure … (72 Wipes)". Montserrat 800 is the closest
// free, complete match (wide, geometric, heavy).
const displayFont = Montserrat({
  subsets: ["latin"],
  weight: "800",
  fallback: ["sans-serif"],
  variable: "--font-display",
});

const satoshi = localFont({
  src: [
    {
      path: "./Satoshi-Regular.woff",
      weight: "400",
      style: "normal",
    },
    {
      path: "./Satoshi-Medium.woff",
      weight: "500",
      style: "normal",
    },
    {
      path: "./Satoshi-Bold.woff",
      weight: "700",
      style: "normal",
    },
  ],
  fallback: ["sans-serif"],
  variable: "--font-satoshi",
});

export { displayFont, satoshi };
