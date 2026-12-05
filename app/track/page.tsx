import type { Metadata } from "next";
import { getChannelConfig } from "@/lib/store";
import { toWhatsappNumber } from "@/lib/whatsapp";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "অর্ডার ট্র্যাক করুন",
  description: "আপনার অর্ডারের সর্বশেষ অবস্থা জানুন।",
  alternates: { canonical: absoluteUrl("/track") },
};

export default async function TrackPage() {
  const channel = await getChannelConfig().catch(() => null);

  return (
    <div className="mx-auto max-w-md rounded-card bg-surface p-8 text-center">
      <h1 className="font-display text-xl">অর্ডার ট্র্যাকিং শীঘ্রই আসছে</h1>
      <p className="mt-2 text-sm text-muted">
        এখন অর্ডারের আপডেট জানতে আমাদের প্রতিনিধির কল করার জন্য অপেক্ষা করুন, অথবা হোয়াটসঅ্যাপে যোগাযোগ করুন।
      </p>
      {channel?.customerCarePhone && (
        <a
          href={`https://wa.me/${toWhatsappNumber(channel.customerCarePhone)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 block w-full rounded-xl bg-leaf py-3 text-center font-semibold text-white"
        >
          অর্ডার সম্পর্কে জানতে হোয়াটসঅ্যাপে যোগাযোগ করুন
        </a>
      )}
    </div>
  );
}
