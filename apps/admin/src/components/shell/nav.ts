import type { Route } from "next";
import { CreditCard, FileText, Inbox, LayoutDashboard, Users, type LucideIcon } from "lucide-react";

export const nav: { href: Route; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/leads", label: "Leads", icon: Inbox },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/payment-links", label: "Payment links", icon: CreditCard },
];

export const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
