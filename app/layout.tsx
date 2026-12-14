import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/sidebar";
import Providers from "@/components/providers";

export const metadata: Metadata = {
  title: { default: "ConvoHub", template: "%s | ConvoHub" },
  description: "ConvoHub developer dashboard — manage projects, API keys, and chat",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full flex bg-[#09090f] text-gray-100 antialiased overflow-hidden">
        <Providers>
          <Sidebar />
          <main className="flex-1 min-w-0 overflow-y-auto">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
