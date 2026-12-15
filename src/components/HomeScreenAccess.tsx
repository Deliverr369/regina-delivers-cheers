import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { Smartphone } from "lucide-react";

// Keep metadata correct when moving between the storefront and driver page.
export function HomeScreenMetadata() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    const driver = pathname === "/driver" || pathname.startsWith("/driver/");
    document.querySelector('link[rel="manifest"]')?.setAttribute("href", driver ? "/driver-manifest.webmanifest" : "/manifest.webmanifest");
    document.querySelector('meta[name="apple-mobile-web-app-title"]')?.setAttribute("content", driver ? "Deliverr Driver" : "Deliverr");
  }, [pathname]);
  return null;
}

export default function HomeScreenAccess({ driver = false }: { driver?: boolean }) {
  return (
    <details className="rounded-xl border border-border bg-card p-3 text-sm text-foreground">
      <summary className="flex cursor-pointer items-center gap-2 font-medium min-h-8">
        <Smartphone className="h-4 w-4 shrink-0 text-primary" />
        Add {driver ? "Driver" : "Deliverr"} to home screen
      </summary>
      <div className="mt-3 space-y-2 text-sm text-muted-foreground">
        <p>Open <strong className="text-foreground">{driver ? "deliverr.ca/driver" : "deliverr.ca"}</strong> in your phone’s browser first.</p>
        <p><strong className="text-foreground">iPhone:</strong> In Safari, tap Share → Add to Home Screen → Add. If offered, leave Open as Web App on.</p>
        <p><strong className="text-foreground">Android:</strong> In Chrome, tap the ⋮ menu → Add to Home screen or Install app, then confirm.</p>
        <p>Name it <strong className="text-foreground">{driver ? "Deliverr Driver" : "Deliverr"}</strong>. Tap the new icon to open {driver ? "your driver page" : "Deliverr"}. Internet access is required{driver ? "; your driver login is still required" : ""}.</p>
      </div>
    </details>
  );
}