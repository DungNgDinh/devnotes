import "./site.css";
import { API_ENDPOINTS } from "@/src/config/api";
import SiteHeader from "@/src/components/site/SiteHeader";
import SiteFooter from "@/src/components/site/SiteFooter";
import type { NavItem, SiteInfo } from "@/src/components/site/types";

type MenuItem = {
  _id: string;
  label: string;
  url: string;
  order: number;
  parentId: { _id: string; label: string } | null;
};

const EMPTY_SITE_INFO: SiteInfo = {
  siteName: "",
  siteDescription: "",
  socialLinks: { facebook: "", twitter: "", instagram: "" },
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

async function getSiteInfo(): Promise<SiteInfo> {
  try {
    const res = await fetch(API_ENDPOINTS.SETTINGS, { cache: "no-store" });
    if (!res.ok) return EMPTY_SITE_INFO;

    const data = await res.json();
    return { ...EMPTY_SITE_INFO, ...data };
  } catch {
    return EMPTY_SITE_INFO;
  }
}

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [menuItems, siteInfo] = await Promise.all([getMenuItems(), getSiteInfo()]);

  return (
    <div id="site-root">
      <SiteHeader menuItems={menuItems} siteName={siteInfo.siteName} />
      {children}
      <SiteFooter menuItems={menuItems} siteInfo={siteInfo} />
    </div>
  );
}
