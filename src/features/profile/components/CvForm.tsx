"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Icon } from "@/ui/Icon";
import { Input } from "@/ui/Input";
import { Select } from "@/ui/Select";
import { Textarea } from "@/ui/Textarea";
import styles from "./CvForm.module.css";

const MONTHS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
].map((label) => ({ value: label, label }));

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 41 }, (_, index) => {
  const year = String(CURRENT_YEAR - index);
  return { value: year, label: year };
});

type ExperienceRow = {
  id: string;
  name: string;
  fromMonth: string;
  fromYear: string;
  toMonth: string;
  toYear: string;
  activity: string;
};

type SkillRow = { id: string; name: string; role: string };

let counter = 0;
const nextId = () => `row-${Date.now()}-${counter++}`;

const newExperience = (): ExperienceRow => ({
  id: nextId(),
  name: "",
  fromMonth: "Janvier",
  fromYear: String(CURRENT_YEAR - 1),
  toMonth: "Décembre",
  toYear: String(CURRENT_YEAR),
  activity: "",
});

const newSkill = (): SkillRow => ({ id: nextId(), name: "", role: "" });

type Errors = Record<string, string>;

export function CvForm() {
  const router = useRouter();
  const [jobTitle, setJobTitle] = useState("");
  const [experiences, setExperiences] = useState<ExperienceRow[]>([newExperience()]);
  const [skills, setSkills] = useState<SkillRow[]>([newSkill()]);
  const [bio, setBio] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  function patchExperience(id: string, patch: Partial<ExperienceRow>) {
    setExperiences((rows) => rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));
    setErrors({});
  }

  function patchSkill(id: string, patch: Partial<SkillRow>) {
    setSkills((rows) => rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));
    setErrors({});
  }

  function save() {
    const found: Errors = {};
    if (!jobTitle.trim()) found.jobTitle = "Indiquez votre fonction.";
    if (!bio.trim()) found.bio = "Présentez-vous en quelques lignes.";
    experiences.forEach((row, index) => {
      if (!row.name.trim()) found[`experience-${index}`] = "Nommez cette expérience.";
    });
    skills.forEach((row, index) => {
      if (!row.name.trim()) found[`skill-${index}`] = "Nommez cette compétence.";
    });

    setErrors(found);
    if (Object.keys(found).length === 0) router.push("/offers");
  }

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
              <fieldset key={row.id} className={styles.block}>
                <legend className={styles.visuallyHidden}>Expérience {index + 1}</legend>
                <Input
                  label="Nom de l’expérience"
                  value={row.name}
                  onChange={(event) => patchExperience(row.id, { name: event.target.value })}
                  error={errors[`experience-${index}`]}
                />
                <div className={styles.dates}>
                  <div className={styles.dateGroup}>
                    <span className={styles.dateLabel}>Date de début</span>
                    <div className={styles.dateRow}>
                      <Select ariaLabel="Mois de début" options={MONTHS} value={row.fromMonth} onChange={(event) => patchExperience(row.id, { fromMonth: event.target.value })} />
                      <Select ariaLabel="Année de début" options={YEARS} value={row.fromYear} onChange={(event) => patchExperience(row.id, { fromYear: event.target.value })} />
                    </div>
                  </div>
                  <div className={styles.dateGroup}>
                    <span className={styles.dateLabel}>Date de fin</span>
                    <div className={styles.dateRow}>
                      <Select ariaLabel="Mois de fin" options={MONTHS} value={row.toMonth} onChange={(event) => patchExperience(row.id, { toMonth: event.target.value })} />
                      <Select ariaLabel="Année de fin" options={YEARS} value={row.toYear} onChange={(event) => patchExperience(row.id, { toYear: event.target.value })} />
                    </div>
                  </div>
                </div>
                <Textarea
                  label="Activité"
                  rows={4}
                  value={row.activity}
                  onChange={(event) => patchExperience(row.id, { activity: event.target.value })}
                />
                {experiences.length > 1 && (
                  <Button size="md" variant="danger" onClick={() => setExperiences((rows) => rows.filter((item) => item.id !== row.id))}>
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
              <fieldset key={row.id} className={styles.block}>
                <legend className={styles.visuallyHidden}>Compétence {index + 1}</legend>
                <Input
                  label="Nom de la compétence"
                  value={row.name}
                  onChange={(event) => patchSkill(row.id, { name: event.target.value })}
                  error={errors[`skill-${index}`]}
                />
                <Textarea
                  label="Fonction"
                  rows={4}
                  value={row.role}
                  onChange={(event) => patchSkill(row.id, { role: event.target.value })}
                />
                {skills.length > 1 && (
                  <Button size="md" variant="danger" onClick={() => setSkills((rows) => rows.filter((item) => item.id !== row.id))}>
                    Retirer cette compétence
                  </Button>
                )}
              </fieldset>
            ))}
            <Button size="md" variant="secondary" onClick={() => setSkills((rows) => [...rows, newSkill()])}>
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
          <Button size="md" onClick={save}>
            Enregistrer
          </Button>
        </div>
      </div>
    </div>
  );
}
