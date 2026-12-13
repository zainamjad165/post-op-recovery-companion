import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Homeward — Post-Op Recovery Companion",
  description: "A calm, patient-friendly companion for organizing post-surgery home care.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
