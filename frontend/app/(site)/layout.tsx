import "./site.css";
import { API_ENDPOINTS } from "@/src/config/api";
import SiteHeader from "@/src/components/site/SiteHeader";
import SiteFooter from "@/src/components/site/SiteFooter";
import type { NavItem } from "@/src/components/site/types";

type MenuItem = {
  _id: string;
  label: string;
  url: string;
  order: number;
  parentId: { _id: string; label: string } | null;
};

async function getMenuItems(): Promise<NavItem[]> {
  try {
    const res = await fetch(API_ENDPOINTS.MENU, { cache: "no-store" });
    if (!res.ok) return [];

    const items: MenuItem[] = await res.json();
    return items
      .filter(item => item.parentId === null)
      .map(item => ({ label: item.label, href: item.url }));
  } catch {
    return [];
  }
}

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const menuItems = await getMenuItems();

  return (
    <div id="site-root">
      <SiteHeader menuItems={menuItems} />
      {children}
      <SiteFooter menuItems={menuItems} />
    </div>
  );
}
