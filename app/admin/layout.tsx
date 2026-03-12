import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin — Ahsan Aleem Portfolio",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif" }}>
      {children}
    </div>
  );
}
