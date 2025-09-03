import '@ant-design/v5-patch-for-react-19';
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { AuthProvider } from '@/contexts/auth-context';
import { BrandingProvider } from '@/contexts/branding-context';
import { SupabaseSetupProvider } from '@/components/supabase-setup-provider';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CRM System",
  description: "Customer Relationship Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AntdRegistry>
          <SupabaseSetupProvider>
            <AuthProvider>
              <BrandingProvider>
                {children}
              </BrandingProvider>
            </AuthProvider>
          </SupabaseSetupProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}
