import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Drama OS — Story Architect",
  description: "A structured development workspace for vertical short-drama series."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
