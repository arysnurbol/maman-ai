import type { Metadata } from "next";
import { bodyFont, headingFont } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: "Maman AI · Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="kk" className={`${bodyFont.variable} ${headingFont.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
