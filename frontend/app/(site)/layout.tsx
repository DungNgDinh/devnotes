import "./site.css";
import SiteHeader from "@/src/components/site/SiteHeader";
import SiteFooter from "@/src/components/site/SiteFooter";

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div id="site-root">
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
