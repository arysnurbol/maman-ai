import { Inter, Montserrat } from "next/font/google";

// Both fonts draw every Kazakh letter (ә ғ қ ң ө ұ ү һ і) natively — checked side by side;
// Unbounded/Onest looked off, Manrope/Wix Madefor fall back to a serif for these letters.
export const bodyFont = Inter({ subsets: ["latin", "cyrillic", "cyrillic-ext"], variable: "--font-body", display: "swap" });
export const headingFont = Montserrat({ subsets: ["latin", "cyrillic", "cyrillic-ext"], variable: "--font-heading", display: "swap" });
