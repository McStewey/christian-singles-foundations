import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Christian Singles | Building the Foundation for a Singles Ministry",
  description:
    "Share your experience and help shape a church community where Christian singles and single parents are fully seen, supported, and invited to lead.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: {
    title: "Christian Singles",
    description: "Building the Foundation for a Singles Ministry",
    images: [{ url: "/og.png", width: 1536, height: 1024, alt: "Christian Singles ministry survey" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
