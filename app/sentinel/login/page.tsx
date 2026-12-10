import type { Metadata } from "next";
import { PageFx } from "@/components/perseus/fx";
import { LoginForm } from "@/components/sentinel/login-form";

export const metadata: Metadata = {
  title: "Sentinel — Sign in",
  description: "Access the Sentinel detector console.",
  robots: { index: false, follow: false },
};

export default function SentinelLoginPage() {
  return (
    <main className="px app">
      <PageFx />
      <div className="login-wrap">
        <LoginForm />
      </div>
    </main>
  );
}
