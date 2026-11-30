import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import { ThemeProvider, THEME_INIT_SCRIPT } from "@/lib/theme";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { WhatsappWidget } from "@/components/whatsapp-widget";
import { QuickViewModal } from "@/components/quick-view-modal";
import { ToastHost } from "@/components/toast-host";
import { RouteTracker } from "@/components/route-tracker";
import { getCategories, getChannelConfig, STORE_NAME } from "@/lib/store";
import { SITE_URL } from "@/lib/seo";

const DEFAULT_DESCRIPTION = `Shop at ${STORE_NAME} — ব্যথা, চুলকানি, সর্দি থেকে দ্রুত আরামের আসল পণ্য`;

export async function generateMetadata(): Promise<Metadata> {
  // Same request RootLayout below makes for the header/footer logo — Next
  // dedupes identical fetches within one render, so this isn't a second
  // network round trip. Falls back to no custom icon (Next's default) if
  // the admin hasn't set a logo yet or the API is briefly unreachable.
  const channel = await getChannelConfig().catch(() => ({ logoUrl: null }));

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: STORE_NAME, template: `%s | ${STORE_NAME}` },
    description: DEFAULT_DESCRIPTION,
    icons: channel.logoUrl
      ? { icon: channel.logoUrl, shortcut: channel.logoUrl, apple: channel.logoUrl }
      : undefined,
    openGraph: {
      type: "website",
      siteName: STORE_NAME,
      title: STORE_NAME,
      description: DEFAULT_DESCRIPTION,
    },
    twitter: {
      card: "summary_large_image",
      title: STORE_NAME,
      description: DEFAULT_DESCRIPTION,
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Falls back to the hardcoded name + no logo if the API is briefly
  // unreachable — a layout-level fetch failure would otherwise take down
  // every page, not just one route.
  const channel = await getChannelConfig().catch(() => ({
    name: STORE_NAME,
    logoUrl: null,
    heroCoupon: null,
    heroSlides: [],
    trustBadges: [],
    comboBanners: [],
    customerCarePhone: null,
    socialLinks: [],
    minimumOrderAmount: null,
    spendingRewards: [],
    quantityDiscounts: [],
    deliveryCharge: null,
    coupons: [],
    brands: [],
  }));
  const categories = await getCategories().catch(() => []);

  return (
    <html lang="bn">
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col bg-bg text-ink antialiased">
        <ThemeProvider>
          <CartProvider quantityDiscounts={channel.quantityDiscounts}>
            <Header channel={channel} categories={categories} />
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 xl:px-8">{children}</main>
            <Footer customerCarePhone={channel.customerCarePhone} socialLinks={channel.socialLinks} />
            <WhatsappWidget
              storeName={channel.name}
              logoUrl={channel.logoUrl}
              customerCarePhone={channel.customerCarePhone}
            />
            <QuickViewModal customerCarePhone={channel.customerCarePhone} />
            <ToastHost />
            <RouteTracker />
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
