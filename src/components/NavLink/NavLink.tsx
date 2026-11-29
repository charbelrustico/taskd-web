"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./NavLink.module.css";

type NavLinkProps = {
  href: string;
  matchPrefix?: string;
  children: React.ReactNode;
};

export function NavLink({ href, matchPrefix, children }: NavLinkProps) {
  const pathname = usePathname();
  const prefix = matchPrefix ?? href;
  const isActive = !href.includes("#") && (pathname === prefix || pathname.startsWith(`${prefix}/`));

  return (
    <Link href={href} className={`${styles.link} ${isActive ? styles.active : ""}`} aria-current={isActive ? "page" : undefined}>
      {children}
    </Link>
  );
}
