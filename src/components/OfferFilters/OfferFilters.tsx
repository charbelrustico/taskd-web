"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { FormEvent } from "react";
import { ChipButton } from "@/ui/Chip";
import { SearchField } from "@/ui/SearchField";
import styles from "./OfferFilters.module.css";

export type SkillOption = { id: string; name: string };

type OfferFiltersProps = {
  skills?: readonly (string | SkillOption)[];
  placeholder?: string;
};

function normalizeSkill(skill: string | SkillOption): SkillOption {
  return typeof skill === "string" ? { id: skill, name: skill } : skill;
}

export function OfferFilters({ skills = [], placeholder = "Recherche votre offre" }: OfferFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const options = skills.map(normalizeSkill);

  const currentQuery = searchParams.get("q") ?? "";
  const currentSkill = searchParams.get("skillId") ?? searchParams.get("skill") ?? "";

  function updateFilter(name: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(name, value);
    else params.delete(name);
    // clean legacy param
    if (name === "skillId") params.delete("skill");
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

      {options.length > 0 && (
        <div className={styles.chips}>
          {options.map((skill) => (
            <ChipButton
              key={skill.id}
              selected={skill.id === currentSkill}
              onClick={() => updateFilter("skillId", skill.id === currentSkill ? "" : skill.id)}
            >
              {skill.name}
            </ChipButton>
          ))}
        </div>
      )}
    </div>
  );
}
