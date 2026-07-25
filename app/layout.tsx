import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const socialImage = `${siteUrl.replace(/\/$/, "")}/og.png`;
const repositoryName = process.env.GITHUB_REPOSITORY?.split("/")[1];
const basePath = process.env.GITHUB_ACTIONS === "true" && repositoryName ? `/${repositoryName}` : "";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Steam Revenue Estimator",
  description: "Estimate Steam unit sales, gross revenue, platform fees, taxes, and developer net revenue from reviews, followers, or wishlists.",
  icons: { icon: `${basePath}/favicon.svg`, shortcut: `${basePath}/favicon.svg` },
  openGraph: {
    title: "Steam Revenue Estimator",
    description: "Reviews → Sales → Net revenue",
    type: "website",
    images: [{ url: socialImage, width: 1728, height: 912, alt: "Steam Revenue Estimator" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Steam Revenue Estimator",
    description: "Reviews → Sales → Net revenue",
    images: [socialImage],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}