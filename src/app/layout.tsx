import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CraveTrade", template: "%s | CraveTrade" },
  description: "A static educational library for Smart Money Concepts.",
  icons: { icon: "/brand/icon.svg", apple: "/brand/apple-touch-icon.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
