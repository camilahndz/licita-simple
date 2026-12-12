import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { PosthogProveedor } from "@/components/posthog-proveedor";

// Geist en toda la app y la portada.
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });

export const metadata: Metadata = {
  title: "Licita Simple",
  description: "Del aviso a la cotización lista: compras municipales para pymes que le venden al Estado.",
  appleWebApp: { capable: true, title: "Licita Simple", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f8fa" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0d10" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CL" className={`h-full ${geist.variable}`}>
      <body className="min-h-full">
        <PosthogProveedor>{children}</PosthogProveedor>
      </body>
    </html>
  );
}
