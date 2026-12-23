"use client";

import { useEffect, useRef, useState } from "react";
import type { PublicUser } from "@/lib/api/contracts";
import styles from "./AppHeader.module.css";

type UserMenuProps = {
  user: PublicUser;
  onLogout: () => Promise<void>;
};

function initials(user: PublicUser): string {
  return `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase() || "?";
}

export function UserMenu({ user, onLogout }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointer(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setIsOpen(false);
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  return (
    <div className={styles.userMenu} ref={rootRef}>
      <button
        type="button"
        className={styles.avatar}
        aria-label="Menu du compte"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        {initials(user)}
      </button>
      {isOpen && (
        <div className={styles.menu} role="menu">
          <div className={styles.userInfo}>
            <div className={styles.userName}>
              {user.firstName} {user.lastName}
            </div>
            <div className={styles.userEmail}>{user.email}</div>
          </div>
          <form action={onLogout}>
            <button type="submit" className={styles.menuItem} role="menuitem">
              Se déconnecter
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
