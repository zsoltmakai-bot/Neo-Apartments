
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
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html:
        "try{document.documentElement.dataset.theme=localStorage.getItem('neo-appearance')==='light'?'light':'dark'}catch{}"
      }} /></head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
