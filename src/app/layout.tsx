import type { Metadata } from "next";
import "./globals.css";
import { ARN, SITE_NAME, SITE_URL } from "@/lib/site";

const DESCRIPTION = "Institutional-grade mutual fund advisory, financial planning, and AI-powered tools.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: DESCRIPTION,
    url: SITE_URL,
    locale: "en_IN",
    images: [{ url: "/images/brand/logo-stacked-dark.png", alt: SITE_NAME }],
  },
  twitter: { card: "summary", title: SITE_NAME, description: DESCRIPTION },
};

// Tells search engines who the firm is (shown in the knowledge panel and rich results)
const organization = {
  "@context": "https://schema.org",
  "@type": "FinancialService",
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/images/brand/logo-stacked-dark.png`,
  description: DESCRIPTION,
  areaServed: "IN",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Near Jain Digital Mart, Hiran Magri",
    addressLocality: "Udaipur",
    addressRegion: "Rajasthan",
    addressCountry: "IN",
  },
  identifier: `AMFI ARN-${ARN}`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
        {children}
      </body>
    </html>
  );
}
