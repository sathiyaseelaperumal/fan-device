import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FanSafe | Ceiling Fan Safety",
  description: "Manage ceiling fan records and annual safety inspections.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
