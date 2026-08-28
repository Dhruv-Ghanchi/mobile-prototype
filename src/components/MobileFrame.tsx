import type { ReactNode } from "react";

/**
 * On mobile viewports the frame is invisible (fills the screen).
 * On larger screens it renders a 390x844 phone-shaped frame centered on the page.
 */
export function MobileFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full flex items-start justify-center bg-zinc-200 sm:py-8">
      <div className="w-full sm:w-[390px] sm:h-[844px] bg-paper text-ink flex flex-col relative overflow-hidden sm:shadow-2xl sm:ring-1 sm:ring-black/5 sm:rounded-[32px] min-h-screen sm:min-h-0">
        {children}
      </div>
    </div>
  );
}
