"use client";
import { usePathname } from "next/navigation";
import "./admin.css";
import AdminSidebar from "@/src/components/admin/AdminSidebar";

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const isLogin = pathname === "/admin/login";

  if (isLogin) {
    return <>{children}</>;
  }

  return (
    <div id="admin-root">
      <AdminSidebar />
      <main style={{ flex: 1, overflowY: "auto", background: "var(--bg)" }}>
        {children}
      </main>
    </div>
  );
}
