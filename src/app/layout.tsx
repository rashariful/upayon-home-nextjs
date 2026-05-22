import type { Metadata } from "next";
import { Inter } from "next/font/google";

// import "@/styles/globals.css";
import "./globals.css"
import { Providers } from "@/components/Providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Upayon - Premium Garment & Industrial Parts",
    template: "%s | Upayon",
  },
  description:
    "Upayon - Your trusted source in Bangladesh for premium garment spare parts and industrial essentials, delivered fast with guaranteed quality.",
  keywords: ["garment parts", "industrial parts", "Bangladesh", "Upayon", "Orbitex"],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.upayon.com",
    siteName: "Upayon",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
