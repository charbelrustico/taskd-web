"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Chip } from "@/ui/Chip";
import { ChipButton } from "@/ui/Chip";
import { Icon } from "@/ui/Icon";
import { Input } from "@/ui/Input";
import { Select } from "@/ui/Select";
import { Textarea } from "@/ui/Textarea";
import { formatBudget } from "@/lib/format";
import { LEVELS, toStepErrors, validateQuestions, type DraftQuestion, type DraftOption, type StepErrors } from "../schemas";
import { saveOfferSectionAction, saveTaskSectionAction, saveTaskQuizAction, uploadTaskFileAction, deleteTaskFileAction } from "../actions";
import styles from "./OfferWorkspace.module.css";

type Skill = { id: string; name: string };
type TaskFile = { id: string; name: string; sizeBytes?: number; createdAt?: string };
type TaskQuiz = { questions?: Array<{ id?: string; statement?: string; text?: string; options?: Array<{ id?: string; title?: string; label?: string; isCorrect?: boolean; correct?: boolean }> }> } | null;
type Task = {
  id: string;
  name?: string;
  description?: string;
  deadline?: string;
  status?: string;
  minBudget?: number | null;
  maxBudget?: number | null;
  requiredLevel?: string | null;
  skillIds?: string[];
  skills?: Array<string | { id?: string; name?: string }>;
  quiz?: TaskQuiz;
  files?: TaskFile[];
};

type Offer = { id: string; name?: string; title?: string; minBudget?: number; maxBudget?: number; budgetMin?: number; budgetMax?: number; description?: string };

function toDateInput(value: unknown): string {
  if (typeof value !== "string" || !value) return "";
  const m = value.match(/^\d{4}-\d{2}-\d{2}/);
  return m ? m[0] : "";
}

function normalizeQuestions(quiz: TaskQuiz): DraftQuestion[] {
  const qs = Array.isArray(quiz?.questions) ? quiz!.questions! : [];
  return qs.map((q, qi) => ({
    id: `q-${qi}-${q?.id ?? qi}`,
    text: String(q?.statement ?? q?.text ?? ""),
    options: Array.isArray(q?.options)
      ? q.options.map((o, oi) => ({
          id: `o-${qi}-${oi}-${o?.id ?? oi}`,
          label: String(o?.title ?? o?.label ?? ""),
          correct: Boolean(o?.isCorrect ?? o?.correct ?? false),
        }))
      : [],
  }));
}

let counter = 0;
const nextId = (prefix: string) => `${prefix}-${Date.now()}-${counter++}`;
const newOption = (): DraftOption => ({ id: nextId("o"), label: "", correct: false });
const newQuestion = (): DraftQuestion => ({ id: nextId("q"), text: "", options: [newOption(), newOption(), newOption(), newOption()] });

function formatSize(bytes?: number): string {
  if (typeof bytes !== "number") return "";
  return `${(bytes / (1024 * 1024)).toFixed(bytes < 1024 * 1024 ? 2 : 1)} Mo`;
}

export function OfferWorkspace({
  offer,
  tasks,
  catalogSkills,
  selectedTaskId,
}: {
  offer: Offer;
  tasks: Task[];
  catalogSkills: Skill[];
  selectedTaskId?: string;
}) {
  const [offerName, setOfferName] = useState(String(offer.name ?? offer.title ?? ""));
  const [offerMin, setOfferMin] = useState(String(offer.minBudget ?? offer.budgetMin ?? ""));
  const [offerMax, setOfferMax] = useState(String(offer.maxBudget ?? offer.budgetMax ?? ""));
  const [offerMsg, setOfferMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [activeTaskId, setActiveTaskId] = useState<string>(selectedTaskId && tasks.some(t => t.id === selectedTaskId) ? selectedTaskId : (tasks[0]?.id ?? ""));
  const [isPending, startTransition] = useTransition();

  const activeTask = useMemo(() => tasks.find((t) => t.id === activeTaskId) ?? null, [tasks, activeTaskId]);

  function saveOffer() {
    setOfferMsg(null);
    startTransition(async () => {
      const res = await saveOfferSectionAction({
        offerId: offer.id,
        name: offerName.trim(),
        budgetMin: Number(offerMin),
        budgetMax: Number(offerMax),
      });
      setOfferMsg(res.ok ? { type: "ok", text: "Offre enregistrée." } : { type: "err", text: res.message });
    });
  }

  return (
    <div className={styles.page}>
      <div className={styles.headerRow}>
        <div>
          <p className={styles.kicker}>Espace offre</p>
          <h1 className={styles.title}>{offerName || "Modifier l'offre"}</h1>
        </div>
        <div className={styles.headerActions}>
          <Link className={styles.backLink} href={`/my-offers/${offer.id}`}>← Retour à l'offre</Link>
          <Link className={styles.backLink} href={`/delegate/task?offerId=${encodeURIComponent(offer.id)}`}>+ Nouvelle tâche</Link>
        </div>
      </div>

      <Card padding="lg" className={styles.section}>
        <div className={styles.sectionHead}>
          <div>
            <h2 className={styles.sectionTitle}>Informations de l'offre</h2>
            <p className={styles.sectionHint}>Modifiez le nom et le budget général. Sauvegarde serveur par section.</p>
          </div>
          <Button size="md" onClick={saveOffer} isLoading={isPending} loadingLabel="Enregistrement...">Enregistrer l'offre</Button>
        </div>
        {offerMsg && <p role="status" className={offerMsg.type === "ok" ? styles.ok : styles.err}>{offerMsg.text}</p>}
        <div className={styles.offerGrid}>
          <Input label="Nom de l'offre" value={offerName} onChange={(e) => setOfferName(e.target.value)} />
          <Input label="Budget min (XOF)" type="number" min={0} value={offerMin} onChange={(e) => setOfferMin(e.target.value)} />
          <Input label="Budget max (XOF)" type="number" min={0} value={offerMax} onChange={(e) => setOfferMax(e.target.value)} />
        </div>
      </Card>

      <div className={styles.tasksLayout}>
        <Card padding="md" className={styles.taskList}>
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>Tâches ({tasks.length})</h2>
          </div>
          {tasks.length === 0 ? (
            <p className={styles.empty}>Aucune tâche. <Link href={`/delegate/task?offerId=${encodeURIComponent(offer.id)}`} className={styles.inlineLink}>Créer une tâche</Link></p>
          ) : (
            <ul className={styles.taskItems}>
              {tasks.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    className={`${styles.taskItem} ${t.id === activeTaskId ? styles.taskItemActive : ""}`}
                    onClick={() => setActiveTaskId(t.id)}
                  >
                    <span className={styles.taskItemName}>{t.name || "Tâche"}</span>
                    <span className={styles.taskItemMeta}>{t.status ?? "—"} · {(t.files ?? []).length} fichier(s)</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className={styles.taskEditor}>
          {activeTask ? (
            <TaskEditor key={activeTask.id} offerId={offer.id} task={activeTask} catalogSkills={catalogSkills} />
          ) : (
            <Card padding="lg" className={styles.section}><p className={styles.empty}>Sélectionnez une tâche pour l'éditer.</p></Card>
          )}
        </div>
      </div>
    </div>
  );
}

function TaskEditor({ offerId, task, catalogSkills }: { offerId: string; task: Task; catalogSkills: Skill[] }) {
  const [name, setName] = useState(String(task.name ?? ""));
  const [description, setDescription] = useState(String(task.description ?? ""));
  const [deadline, setDeadline] = useState(toDateInput(task.deadline));
  const [minBudget, setMinBudget] = useState(task.minBudget != null ? String(task.minBudget) : "");
  const [maxBudget, setMaxBudget] = useState(task.maxBudget != null ? String(task.maxBudget) : "");
  const [level, setLevel] = useState(String(task.requiredLevel ?? "expert"));
  const [skillIds, setSkillIds] = useState<string[]>(() => {
    if (Array.isArray(task.skillIds)) return task.skillIds;
    if (Array.isArray(task.skills)) return task.skills.map((s) => (typeof s === "string" ? s : s?.id)).filter((s): s is string => Boolean(s));
    return [];
  });
  const [questions, setQuestions] = useState<DraftQuestion[]>(() => normalizeQuestions(task.quiz ?? null));
  const [files, setFiles] = useState<TaskFile[]>(task.files ?? []);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [quizMsg, setQuizMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [fileMsg, setFileMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isQuizPending, startQuizTransition] = useTransition();
  const [isFilePending, startFileTransition] = useTransition();

  const nameById = new Map(catalogSkills.map((s) => [s.id, s.name]));

  function toggleSkill(id: string) {
    setSkillIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function saveTask() {
    setMsg(null);
    startTransition(async () => {
      const res = await saveTaskSectionAction({
        offerId,
        taskId: task.id,
        name: name.trim(),
        description: description.trim(),
        deadline,
        minBudget: Number(minBudget),
        maxBudget: Number(maxBudget),
        requiredLevel: level,
        skillIds,
      });
      setMsg(res.ok ? { type: "ok", text: "Tâche enregistrée." } : { type: "err", text: res.message });
    });
  }

  function saveQuiz() {
    const err = validateQuestions(questions);
    if (err) { setQuizMsg({ type: "err", text: err }); return; }
    setQuizMsg(null);
    startQuizTransition(async () => {
      const res = await saveTaskQuizAction({
        offerId,
        taskId: task.id,
        taskName: name.trim() || task.name || "Tâche",
        questions: questions.map((q) => ({
          statement: q.text.trim(),
          options: q.options.filter((o) => o.label.trim()).map((o) => ({ title: o.label.trim(), isCorrect: o.correct })),
        })),
      });
      setQuizMsg(res.ok ? { type: "ok", text: "Quiz enregistré." } : { type: "err", text: res.message });
    });
  }

  function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const list = e.target.files;
    if (!list || list.length === 0) return;
    const picked = Array.from(list);
    e.target.value = "";
    setFileMsg(null);
    startFileTransition(async () => {
      const failed: string[] = [];
      for (const f of picked) {
        const fd = new FormData();
        fd.append("file", f, f.name);
        const up = await uploadTaskFileAction(task.id, fd);
        if (!up.ok) failed.push(f.name);
      }
      if (failed.length) setFileMsg({ type: "err", text: `Échec upload: ${failed.join(", ")}` });
      else setFileMsg({ type: "ok", text: "Fichier(s) uploadé(s). Rechargez la page pour voir la liste à jour." });
    });
  }

  function onDeleteFile(fileId: string) {
    if (!confirm("Supprimer ce fichier ?")) return;
    setFileMsg(null);
    startFileTransition(async () => {
      const res = await deleteTaskFileAction({ offerId, fileId });
      if (res.ok) {
        setFiles((prev) => prev.filter((f) => f.id !== fileId));
        setFileMsg({ type: "ok", text: "Fichier supprimé." });
      } else {
        setFileMsg({ type: "err", text: res.message });
      }
    });
  }

  function updateQuestion(id: string, patch: Partial<DraftQuestion>) {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  }
  function updateOption(qid: string, oid: string, patch: Partial<DraftOption>) {
    setQuestions((prev) => prev.map((q) => {
      if (q.id !== qid) return q;
      return {
        ...q,
        options: q.options.map((o) => {
          if (o.id === oid) return { ...o, ...patch };
          if (patch.correct === true) return { ...o, correct: false };
          return o;
        }),
      };
    }));
  }

  return (
    <div className={styles.editorStack}>
      <Card padding="lg" className={styles.section}>
        <div className={styles.sectionHead}>
          <div>
            <h2 className={styles.sectionTitle}>Détails de la tâche</h2>
            <p className={styles.sectionHint}>Statut: <strong>{task.status ?? "—"}</strong>. Les modifications sont enregistrées côté serveur quand vous cliquez sur “Enregistrer”.</p>
          </div>
          <Button size="md" onClick={saveTask} isLoading={isPending} loadingLabel="Enregistrement...">Enregistrer la tâche</Button>
        </div>
        {msg && <p role="status" className={msg.type === "ok" ? styles.ok : styles.err}>{msg.text}</p>}
        <div className={styles.fieldGrid}>
          <Input label="Nom de la tâche" value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Deadline" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        </div>
        <Textarea label="Description" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} />
        <div className={styles.fieldGrid}>
          <Select label="Niveau" value={level} onChange={(e) => setLevel(e.target.value)} options={LEVELS} />
          <Input label="Budget min (XOF)" type="number" min={0} value={minBudget} onChange={(e) => setMinBudget(e.target.value)} />
          <Input label="Budget max (XOF)" type="number" min={0} value={maxBudget} onChange={(e) => setMaxBudget(e.target.value)} />
        </div>
        <div>
          <p className={styles.label}>Compétences</p>
          <div className={styles.chips}>
            {skillIds.map((id) => (
              <span key={id} className={styles.selectedChip}>
                {nameById.get(id) ?? id}
                <button type="button" className={styles.chipRemove} onClick={() => toggleSkill(id)} aria-label="Retirer">×</button>
              </span>
            ))}
          </div>
          <div className={styles.chips}>
            {catalogSkills.map((s) => (
              <ChipButton key={s.id} selected={skillIds.includes(s.id)} onClick={() => toggleSkill(s.id)}>{s.name}</ChipButton>
            ))}
          </div>
        </div>
      </Card>

      <Card padding="lg" className={styles.section}>
        <div className={styles.sectionHead}>
          <div>
            <h2 className={styles.sectionTitle}>Pièces jointes</h2>
            <p className={styles.sectionHint}>Documents de la tâche sélectionnée. L’upload est immédiat.</p>
          </div>
          <label className={styles.uploadBtn}>
            <input type="file" multiple hidden onChange={onUpload} />
            <span>{isFilePending ? "Upload..." : "Ajouter des fichiers"}</span>
          </label>
        </div>
        {fileMsg && <p role="status" className={fileMsg.type === "ok" ? styles.ok : styles.err}>{fileMsg.text}</p>}
        {files.length === 0 ? (
          <p className={styles.empty}>Aucun fichier joint.</p>
        ) : (
          <ul className={styles.fileList}>
            {files.map((f) => (
              <li key={f.id} className={styles.fileRow}>
                <span className={styles.fileName}>{f.name}</span>
                <span className={styles.fileMeta}>{formatSize(f.sizeBytes)}</span>
                <a className={styles.fileLink} href={`/api/v1/files/${f.id}`} target="_blank" rel="noreferrer">Ouvrir</a>
                <button type="button" className={styles.fileDelete} onClick={() => onDeleteFile(f.id)} disabled={isFilePending}>Supprimer</button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card padding="lg" className={styles.section}>
        <div className={styles.sectionHead}>
          <div>
            <h2 className={styles.sectionTitle}>Quiz / questions</h2>
            <p className={styles.sectionHint}>1 seule bonne réponse par question, 2 à 6 options, énoncé &gt;= 10 caractères.</p>
          </div>
          <div className={styles.inlineActions}>
            <Button size="md" variant="secondary" onClick={() => setQuestions((p) => [...p, newQuestion()])}>+ Question</Button>
            <Button size="md" onClick={saveQuiz} isLoading={isQuizPending} loadingLabel="Enregistrement...">Enregistrer le quiz</Button>
          </div>
        </div>
        {quizMsg && <p role="status" className={quizMsg.type === "ok" ? styles.ok : styles.err}>{quizMsg.text}</p>}
        {questions.length === 0 ? (
          <p className={styles.empty}>Aucune question.</p>
        ) : (
          <div className={styles.questions}>
            {questions.map((q, qi) => (
              <div key={q.id} className={styles.questionCard}>
                <div className={styles.questionHead}>
                  <strong>Question {qi + 1}</strong>
                  <button type="button" className={styles.fileDelete} onClick={() => setQuestions((p) => p.filter((x) => x.id !== q.id))}>Supprimer</button>
                </div>
                <Input label="Énoncé" value={q.text} onChange={(e) => updateQuestion(q.id, { text: e.target.value })} />
                <div className={styles.options}>
                  {q.options.map((o, oi) => (
                    <div key={o.id} className={styles.optionRow}>
                      <label className={styles.correctLabel}>
                        <input type="checkbox" checked={o.correct} onChange={(e) => updateOption(q.id, o.id, { correct: e.target.checked })} />
                        <span>Correcte</span>
                      </label>
                      <input className={styles.optionInput} value={o.label} onChange={(e) => updateOption(q.id, o.id, { label: e.target.value })} placeholder={`Réponse ${oi + 1}`} />
                      <button type="button" className={styles.fileDelete} onClick={() => updateQuestion(q.id, { options: q.options.filter((x) => x.id !== o.id) })}>×</button>
                    </div>
                  ))}
                </div>
                <Button size="md" variant="secondary" disabled={q.options.length >= 6} onClick={() => updateQuestion(q.id, { options: [...q.options, newOption()] })}>+ Option</Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
