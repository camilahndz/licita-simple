import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { PosthogProveedor } from "@/components/posthog-proveedor";

// Inter reemplaza a San Francisco en equipos que no son Apple (Windows, Android).
// En iPhone y Mac se usa la letra del sistema.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", axes: ["opsz"], display: "swap" });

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
    { media: "(prefers-color-scheme: light)", color: "#f2f2f7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CL" className={`h-full ${inter.variable}`}>
      <body className="min-h-full">
        <PosthogProveedor>{children}</PosthogProveedor>
      </body>
    </html>
  );
}
