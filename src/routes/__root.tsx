import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../style.css?url";
import { reportLovableError } from "../lib/error-reporting";
import { AppStateProvider } from "../lib/appState";
import { MobileFrame } from "../components/MobileFrame";
import { BottomNav } from "../components/BottomNav";
import { Toaster } from "../components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="max-w-md text-center">
        <h1 className="text-6xl font-bold text-ink">404</h1>
        <p className="mt-2 text-sm text-muted-foreground">This screen doesn't exist.</p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-md bg-ink px-4 py-2 text-sm font-medium text-paper"
        >
          Back to login
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold text-ink">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-6 rounded-md bg-ink px-4 py-2 text-sm font-medium text-paper"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#f8f6f2" },
      { title: "ReturnFlow — Returns Logistics" },
      {
        name: "description",
        content:
          "ReturnFlow mobile app prototype for delivery agents, hub staff, and admins managing product returns.",
      },
      { property: "og:title", content: "ReturnFlow — Returns Logistics" },
      {
        property: "og:description",
        content: "Mobile app for pickup, verification, sealing, and storage of returned items.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.json" },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const routerState = useRouterState();
  return (
    <QueryClientProvider client={queryClient}>
      <AppStateProvider>
        <MobileFrame>
          <div
            key={routerState.location.pathname}
            className="flex-1 flex flex-col overflow-hidden animate-in fade-in slide-in-from-right-2 duration-200"
          >
            <Outlet />
          </div>
          <BottomNav />
          <Toaster position="top-center" />
        </MobileFrame>
      </AppStateProvider>
    </QueryClientProvider>
  );
}
