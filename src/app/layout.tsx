import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ask Marham Better | Clearer Questions for Doctors",
  description:
    "An unofficial prototype exploring how patients in Pakistan can prepare clearer questions for doctors in Roman Urdu, Urdu, or English.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
