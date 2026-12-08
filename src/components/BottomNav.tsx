"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import {
  Home,
  CalendarDays,
  GraduationCap,
  Mail,
  LineChart,
  ChefHat,
  Newspaper,
} from "lucide-react";

const TABS = [
  { href: "/", label: "Today", Icon: Home },
  { href: "/calendar", label: "Calendar", Icon: CalendarDays },
  { href: "/school", label: "School", Icon: GraduationCap },
  { href: "/email", label: "Email", Icon: Mail },
  { href: "/cfa", label: "CFA", Icon: LineChart },
  { href: "/kitchen", label: "Kitchen", Icon: ChefHat },
  { href: "/news", label: "News", Icon: Newspaper },
];

function NavLinks({ pathname }: { pathname: string }) {
  return (
    <>
      {TABS.map(({ href, label, Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-1 flex-col items-center justify-center gap-1 py-2.5 transition-colors ${
              active ? "text-[var(--color-gold-bright)]" : "text-[#76767f]"
            }`}
          >
            <Icon size={20} strokeWidth={1.75} />
            <span className="text-[10px] font-medium">{label}</span>
            {active && (
              <span className="absolute bottom-0 h-[2px] w-8 rounded-full bg-[var(--color-gold)]" />
            )}
          </Link>
        );
      })}
    </>
  );
}

function ActiveNavLinks() {
  const pathname = usePathname();
  return <NavLinks pathname={pathname} />;
}

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 rounded-t-3xl border-t border-[rgba(255,255,255,0.08)] bg-[rgba(10,10,13,0.92)] backdrop-blur-md pb-[env(safe-area-inset-bottom)]">
      <div className="relative mx-auto flex max-w-xl">
        <Suspense fallback={<NavLinks pathname="" />}>
          <ActiveNavLinks />
        </Suspense>
      </div>
    </nav>
  );
}
