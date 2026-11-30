"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { FormEvent } from "react";
import { ChipButton } from "@/ui/Chip";
import { SearchField } from "@/ui/SearchField";
import styles from "./OfferFilters.module.css";

type OfferFiltersProps = {
  skills?: readonly string[];
  placeholder?: string;
};

export function OfferFilters({ skills = [], placeholder = "Recherche votre offre" }: OfferFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentQuery = searchParams.get("q") ?? "";
  const currentSkill = searchParams.get("skill") ?? "";

  function updateFilter(name: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(name, value);
    else params.delete(name);
    params.delete("limit");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    updateFilter("q", String(data.get("q") ?? "").trim());
  }

  return (
    <div className={styles.filters} role="search">
      <form onSubmit={handleSubmit} className={styles.form}>
        <SearchField key={currentQuery} name="q" label={placeholder} placeholder={placeholder} defaultValue={currentQuery} />
      </form>

      {skills.length > 0 && (
        <div className={styles.chips}>
          {skills.map((skill) => (
            <ChipButton
              key={skill}
              selected={skill === currentSkill}
              onClick={() => updateFilter("skill", skill === currentSkill ? "" : skill)}
            >
              {skill}
            </ChipButton>
          ))}
        </div>
      )}
    </div>
  );
}
