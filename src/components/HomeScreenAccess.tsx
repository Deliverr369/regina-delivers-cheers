import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { Smartphone } from "lucide-react";

// Keep each home-screen entry distinct during client navigation.
export function HomeScreenMetadata() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    const driver = pathname === "/driver" || pathname.startsWith("/driver/");
    const admin = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
    document.querySelector('link[rel="manifest"]')?.setAttribute("href", admin ? "/admin-manifest.webmanifest" : driver ? "/driver-manifest.webmanifest" : "/manifest.webmanifest");
    document.querySelector('meta[name="apple-mobile-web-app-title"]')?.setAttribute("content", admin ? "Deliverr Admin" : driver ? "Deliverr Driver" : "Deliverr");
  }, [pathname]);
  return null;
}

export default function HomeScreenAccess({ driver = false, admin = false }: { driver?: boolean; admin?: boolean }) {
  const name = admin ? "Deliverr Admin" : driver ? "Deliverr Driver" : "Deliverr";
  const address = admin ? "deliverr.ca/dashboard" : driver ? "deliverr.ca/driver" : "deliverr.ca";
  return (
    <details className="rounded-xl border border-border bg-card p-3 text-sm text-foreground">
      <summary className="flex cursor-pointer items-center gap-2 font-medium min-h-8">
        <Smartphone className="h-4 w-4 shrink-0 text-primary" />
        Add {admin ? "Admin dashboard" : driver ? "Driver" : "Deliverr"} to home screen
      </summary>
      <div className="mt-3 space-y-2 text-sm text-muted-foreground">
        <p>Open <strong className="text-foreground">{address}</strong> in your phone’s browser first.</p>
        <p><strong className="text-foreground">Android shortcut:</strong> Open this page in regular Chrome (not Incognito or inside WhatsApp). Tap ⋮ → Add to Home screen → Create shortcut → Add, if those options are shown. Choose Create shortcut instead of Install app.</p>
        <p><strong className="text-foreground">iPhone shortcut:</strong> Open this page in Safari. Tap Share → Add to Home Screen. If shown, turn Open as Web App off to save a browser shortcut, then tap Add.</p>
        <p><strong className="text-foreground">“App cannot be installed”?</strong> Cancel the installation and use the shortcut steps above. If Chrome only offers Install, try opening the same link in your phone’s other browser and choosing Add page to → Home screen. The shortcut opens the live page; no app installation is needed.</p>
        <p>Name it <strong className="text-foreground">{name}</strong>. Tap the new icon to open {admin ? "your management dashboard" : driver ? "your driver page" : "Deliverr"}. Internet access is required{admin ? "; your admin login is still required" : driver ? "; your driver login is still required" : ""}.</p>
      </div>
    </details>
  );
}