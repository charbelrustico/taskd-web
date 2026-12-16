import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { apiGet } from "@/lib/api-client";

export const metadata: Metadata = { title: "Mes tests" };

type MyApplication = {
  taskId: string;
  taskName?: string;
  offerName?: string;
  status?: string;
  appliedAt?: string;
  quizScore?: number | null;
};

export default async function TestsPage() {
  let applications: MyApplication[] = [];
  try {
    const { data } = await apiGet<MyApplication[]>("/me/applications");
    applications = Array.isArray(data) ? data : [];
  } catch {
    applications = [];
  }

  return (
    <PageShell title="Mes tests">
      {applications.length === 0 ? (
        <p>Aucune candidature / test pour le moment.</p>
      ) : (
        <ul style={{ display: "grid", gap: 12 }}>
          {applications.map((a) => (
            <li key={`${a.taskId}`} style={{ padding: 16, border: "1px solid #e5e7eb", borderRadius: 12 }}>
              <strong>{a.taskName ?? a.taskId}</strong>
              {a.offerName ? <div>{a.offerName}</div> : null}
              <div>Statut : {a.status ?? "—"}</div>
              <div>Score quiz : {typeof a.quizScore === "number" ? `${a.quizScore}/100` : "—"}</div>
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}
