import type { Metadata } from "next";
import Script from "next/script";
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
  const channel = await getChannelConfig().catch(() => ({ logoUrl: null, googleSiteVerification: null }));

  return {
    metadataBase: new URL(SITE_URL),
    // The bare store name alone was a missed opportunity in browser tab
    // previews, search results and bookmarks, which lean heavily on this
    // tag — unlike Daraz's "Online Shopping in Bangladesh: Order Now from
    // Daraz.com.bd", a plain "Relief Care bd" told a viewer nothing about
    // what the store sells. Only affects the homepage (the only page with
    // no title of its own) — every other page still uses the %s template.
    title: {
      default: `${STORE_NAME} — ব্যথা, চুলকানি, সর্দির আসল পণ্য | ক্যাশ অন ডেলিভারি`,
      template: `%s | ${STORE_NAME}`,
    },
    description: DEFAULT_DESCRIPTION,
    icons: channel.logoUrl
      ? { icon: channel.logoUrl, shortcut: channel.logoUrl, apple: channel.logoUrl }
      : undefined,
    // Settings → Marketing & SEO — Google Search Console's HTML-tag
    // verification method, rendered as <meta name="google-site-verification">.
    verification: channel.googleSiteVerification
      ? { google: channel.googleSiteVerification }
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
    heroBannerEnabled: true,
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
    googleAnalyticsId: null,
    metaPixelId: null,
    googleTagManagerId: null,
    googleSiteVerification: null,
  }));
  const categories = await getCategories().catch(() => []);

  return (
    <html lang="bn">
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col bg-bg text-ink antialiased">
        {/* Settings → Marketing & SEO — each script only loads when its own
            ID is actually set; admins can run GTM, GA4 and the Meta Pixel
            independently or together. */}
        {channel.googleTagManagerId && (
          <>
            <Script id="gtm-init" strategy="afterInteractive">
              {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                })(window,document,'script','dataLayer','${channel.googleTagManagerId}');`}
            </Script>
            <noscript>
              <iframe
                src={`https://www.googletagmanager.com/ns.html?id=${channel.googleTagManagerId}`}
                height="0"
                width="0"
                style={{ display: "none", visibility: "hidden" }}
              />
            </noscript>
          </>
        )}
        {channel.googleAnalyticsId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${channel.googleAnalyticsId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${channel.googleAnalyticsId}');`}
            </Script>
          </>
        )}
        {channel.metaPixelId && (
          <>
            <Script id="meta-pixel-init" strategy="afterInteractive">
              {`!function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '${channel.metaPixelId}');
                fbq('track', 'PageView');`}
            </Script>
            <noscript>
              {/* eslint-disable-next-line @next/next/no-img-element -- Meta's documented noscript pixel fallback */}
              <img
                height="1"
                width="1"
                style={{ display: "none" }}
                src={`https://www.facebook.com/tr?id=${channel.metaPixelId}&ev=PageView&noscript=1`}
                alt=""
              />
            </noscript>
          </>
        )}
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
