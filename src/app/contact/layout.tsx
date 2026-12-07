import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us & Location",
  description:
    "Contact RIGA Dance Academy in Battaramulla, Sri Lanka. Call, email, or visit our studio for enrollment queries, class schedules, and workshop details.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact RIGA Dance Academy | Battaramulla, Sri Lanka",
    description:
      "Get in touch with us in Battaramulla, Sri Lanka. Call +94 76 340 1285 / +94 76 285 7503 or email inforigadance@gmail.com.",
    url: "/contact",
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
