import type { Metadata } from "next";
import { QuizFlow } from "@/components/quiz-flow";
import { absoluteUrl } from "@/lib/seo";

// QuizFlow itself is already a separate "use client" component — this page
// stays a Server Component purely so it can export its own metadata
// (a client component can't export `metadata`).
export const metadata: Metadata = {
  title: "কোনটা নেবেন? সমস্যা অনুযায়ী পণ্য খুঁজুন",
  description: "৩টা প্রশ্নের উত্তর দিন, আমরা আপনার সমস্যার জন্য সঠিক পণ্য খুঁজে দেব।",
  alternates: { canonical: absoluteUrl("/quiz") },
};

export default function QuizPage() {
  return <QuizFlow />;
}
