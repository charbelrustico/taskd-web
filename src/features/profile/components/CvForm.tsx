"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Icon } from "@/ui/Icon";
import { Input } from "@/ui/Input";
import { Select } from "@/ui/Select";
import { Textarea } from "@/ui/Textarea";
import { saveCvAction } from "../actions";
import type { CvRecord } from "../api";
import styles from "./CvForm.module.css";

const MONTHS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
].map((label, i) => ({ value: String(i + 1).padStart(2, "0"), label }));

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 41 }, (_, index) => {
  const year = String(CURRENT_YEAR - index);
  return { value: year, label: year };
});

type ExperienceRow = {
  id?: string;
  localId: string;
  name: string;
  fromMonth: string;
  fromYear: string;
  toMonth: string;
  toYear: string;
  activity: string;
};

type SkillRow = { localId: string; skillId: string; role: string };

let counter = 0;
const nextId = () => `row-${Date.now()}-${counter++}`;

const newExperience = (): ExperienceRow => ({
  localId: nextId(),
  name: "",
  fromMonth: "01",
  fromYear: String(CURRENT_YEAR - 1),
  toMonth: "12",
  toYear: String(CURRENT_YEAR),
  activity: "",
});

const newSkill = (defaultSkillId = ""): SkillRow => ({ localId: nextId(), skillId: defaultSkillId, role: "" });

type Errors = Record<string, string>;

function toIsoDate(year: string, month: string): string {
  return `${year}-${month}-01`;
}

function parseIsoDate(value: string | null | undefined): { year: string; month: string } {
  if (!value) return { year: String(CURRENT_YEAR), month: "01" };
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return { year: String(CURRENT_YEAR), month: "01" };
  return { year: String(d.getUTCFullYear()), month: String(d.getUTCMonth() + 1).padStart(2, "0") };
}

export function CvForm({
  initialCv,
  catalogSkills = [],
}: {
  initialCv?: CvRecord;
  catalogSkills?: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [jobTitle, setJobTitle] = useState(initialCv?.function ?? "");
  const [experiences, setExperiences] = useState<ExperienceRow[]>(
    initialCv?.experiences?.length
      ? initialCv.experiences.map((e) => {
          const start = parseIsoDate(e.startDate);
          const end = parseIsoDate(e.endDate ?? e.startDate);
          return {
            id: e.id,
            localId: e.id,
            name: e.name,
            fromMonth: start.month,
            fromYear: start.year,
            toMonth: end.month,
            toYear: end.year,
            activity: e.activity ?? "",
          };
        })
      : [newExperience()],
  );
  const [deletedExperienceIds, setDeletedExperienceIds] = useState<string[]>([]);
  const [skills, setSkills] = useState<SkillRow[]>(
    initialCv?.skills?.length
      ? initialCv.skills.map((s) => ({ localId: s.id, skillId: s.id, role: s.function ?? "" }))
      : [newSkill(catalogSkills[0]?.id ?? "")],
  );
  const [bio, setBio] = useState(initialCv?.biography ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  function patchExperience(localId: string, patch: Partial<ExperienceRow>) {
    setExperiences((rows) => rows.map((row) => (row.localId === localId ? { ...row, ...patch } : row)));
    setErrors({});
  }

  function patchSkill(localId: string, patch: Partial<SkillRow>) {
    setSkills((rows) => rows.map((row) => (row.localId === localId ? { ...row, ...patch } : row)));
    setErrors({});
  }

  function removeExperience(row: ExperienceRow) {
    if (row.id) setDeletedExperienceIds((ids) => [...ids, row.id!]);
    setExperiences((rows) => rows.filter((item) => item.localId !== row.localId));
  }

  function save() {
    const found: Errors = {};
    if (!jobTitle.trim()) found.jobTitle = "Indiquez votre fonction.";
    if (!bio.trim()) found.bio = "Présentez-vous en quelques lignes.";
    experiences.forEach((row, index) => {
      if (!row.name.trim()) found[`experience-${index}`] = "Nommez cette expérience.";
    });
    const selectedSkillIds = skills.map((s) => s.skillId).filter(Boolean);
    if (selectedSkillIds.length === 0) found.skills = "Sélectionnez au moins une compétence.";
    if (new Set(selectedSkillIds).size !== selectedSkillIds.length) found.skills = "Chaque compétence doit être unique.";
    skills.forEach((row, index) => {
      if (!row.skillId) found[`skill-${index}`] = "Sélectionnez une compétence.";
    });

    setErrors(found);
    if (Object.keys(found).length > 0) return;

    startTransition(async () => {
      setSubmitError(null);
      const res = await saveCvAction({
        function: jobTitle.trim(),
        biography: bio.trim(),
        experiences: experiences.map((row) => ({
          id: row.id,
          name: row.name.trim(),
          startDate: toIsoDate(row.fromYear, row.fromMonth),
          endDate: toIsoDate(row.toYear, row.toMonth),
          activity: row.activity.trim() || null,
        })),
        skills: skills.map((row) => ({ skillId: row.skillId, function: row.role.trim() || null })),
        deletedExperienceIds,
      });
      if (!res.ok) {
        setSubmitError(res.message ?? "Impossible d'enregistrer le CV.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    });
  }

  const skillOptions = catalogSkills.map((s) => ({ value: s.id, label: s.name }));

  return (
    <div className={styles.form}>
      <div className={styles.job}>
        <Input
          label="Fonction"
          value={jobTitle}
          onChange={(event) => {
            setJobTitle(event.target.value);
            setErrors({});
          }}
          error={errors.jobTitle}
          placeholder="Entrer votre fonction"
        />
      </div>

      <div className={styles.columns}>
        <div className={styles.left}>
          <Card padding="lg" as="section" aria-label="Expérience">
            <h2 className={styles.sectionTitle}>Expérience</h2>
            {experiences.map((row, index) => (
              <fieldset key={row.localId} className={styles.block}>
                <legend className={styles.visuallyHidden}>Expérience {index + 1}</legend>
                <Input
                  label="Nom de l'expérience"
                  value={row.name}
                  onChange={(event) => patchExperience(row.localId, { name: event.target.value })}
                  error={errors[`experience-${index}`]}
                />
                <div className={styles.dates}>
                  <div className={styles.dateGroup}>
                    <span className={styles.dateLabel}>Date de début</span>
                    <div className={styles.dateRow}>
                      <Select ariaLabel="Mois de début" options={MONTHS} value={row.fromMonth} onChange={(event) => patchExperience(row.localId, { fromMonth: event.target.value })} />
                      <Select ariaLabel="Année de début" options={YEARS} value={row.fromYear} onChange={(event) => patchExperience(row.localId, { fromYear: event.target.value })} />
                    </div>
                  </div>
                  <div className={styles.dateGroup}>
                    <span className={styles.dateLabel}>Date de fin</span>
                    <div className={styles.dateRow}>
                      <Select ariaLabel="Mois de fin" options={MONTHS} value={row.toMonth} onChange={(event) => patchExperience(row.localId, { toMonth: event.target.value })} />
                      <Select ariaLabel="Année de fin" options={YEARS} value={row.toYear} onChange={(event) => patchExperience(row.localId, { toYear: event.target.value })} />
                    </div>
                  </div>
                </div>
                <Textarea
                  label="Activité"
                  rows={4}
                  value={row.activity}
                  onChange={(event) => patchExperience(row.localId, { activity: event.target.value })}
                />
                {experiences.length > 1 && (
                  <Button size="md" variant="danger" onClick={() => removeExperience(row)}>
                    Retirer cette expérience
                  </Button>
                )}
              </fieldset>
            ))}
            <Button size="md" variant="secondary" onClick={() => setExperiences((rows) => [...rows, newExperience()])}>
              <Icon name="plus" size={14} /> Ajouter une expérience
            </Button>
          </Card>

          <Card padding="lg" as="section" aria-label="Compétences">
            <h2 className={styles.sectionTitle}>Compétences</h2>
            {skills.map((row, index) => (
              <fieldset key={row.localId} className={styles.block}>
                <legend className={styles.visuallyHidden}>Compétence {index + 1}</legend>
                <Select
                  label="Compétence"
                  options={[{ value: "", label: "Sélectionner une compétence" }, ...skillOptions]}
                  value={row.skillId}
                  onChange={(event) => patchSkill(row.localId, { skillId: event.target.value })}
                />
                {errors[`skill-${index}`] && <p className={styles.error} role="alert">{errors[`skill-${index}`]}</p>}
                <Textarea
                  label="Fonction"
                  rows={4}
                  value={row.role}
                  onChange={(event) => patchSkill(row.localId, { role: event.target.value })}
                />
                {skills.length > 1 && (
                  <Button size="md" variant="danger" onClick={() => setSkills((rows) => rows.filter((item) => item.localId !== row.localId))}>
                    Retirer cette compétence
                  </Button>
                )}
              </fieldset>
            ))}
            {errors.skills && <p className={styles.error} role="alert">{errors.skills}</p>}
            <Button size="md" variant="secondary" onClick={() => setSkills((rows) => [...rows, newSkill(catalogSkills[0]?.id ?? "")])}>
              <Icon name="plus" size={14} /> Ajouter une compétence
            </Button>
          </Card>
        </div>

        <div className={styles.right}>
          <Card padding="lg" as="section" aria-label="Biographie">
            <h2 className={styles.sectionTitle}>Biographie</h2>
            <Textarea
              label="Présentez-vous"
              rows={8}
              value={bio}
              onChange={(event) => {
                setBio(event.target.value);
                setErrors({});
              }}
              error={errors.bio}
            />
          </Card>
          {submitError && <p className={styles.error} role="alert">{submitError}</p>}
          <Button size="md" onClick={save} isLoading={isPending} loadingLabel="Enregistrement...">
            Enregistrer
          </Button>
        </div>
      </div>
    </div>
  );
}

