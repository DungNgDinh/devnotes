"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import "./admin.css";
import AdminSidebar from "@/src/components/admin/AdminSidebar";
import { getTokenRole } from "@/src/lib/auth";

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === "/admin/login";
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (isLogin) return;

    const token = localStorage.getItem("token");
    if (!token || getTokenRole(token) !== "admin") {
      localStorage.removeItem("token");
      router.push("/admin/login");
      return;
    }
    setAuthorized(true);
  }, [isLogin, pathname, router]);

  if (isLogin) {
    return <>{children}</>;
  }

  if (!authorized) {
    return null;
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
