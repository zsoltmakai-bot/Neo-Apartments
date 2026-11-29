
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Neo Apartments | Budapest",
  description:
    "Budapest apartment rentals and property management by Neo Apartments Kft.",
  icons: {
    icon: "/neo-logo.png",
    apple: "/neo-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
