"use client";
import { useState } from "react";
import { Loader2, Users, Gavel, FileText, Scale, BookOpen, CheckCircle2 } from "lucide-react";
import type { Summary } from "@/lib/validators/summarySchema";

const FIELDS: { key: keyof Summary; label: string; icon: React.ElementType }[] = [
    { key: "overview", label: "Case Overview", icon: FileText },
    { key: "parties", label: "Parties Involved", icon: Users },
    { key: "legalIssues", label: "Legal Issues", icon: Scale },
    { key: "importantClauses", label: "Important Clauses", icon: BookOpen },
    { key: "courtObservations", label: "Court Observations", icon: Gavel },
    { key: "verdict", label: "Final Verdict", icon: CheckCircle2 },
];

export function CaseSummary({ caseId }: { caseId: string }) {
    const [summary, setSummary] = useState<Summary | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function generate() {
        setLoading(true); setError(null);
        try {
            const res = await fetch("/api/summarize", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ caseId, userId: "demo-user" }),
            });
            const data = await res.json();
            if (!res.ok) { setError(data.error); return; }
            setSummary(data);
        } catch { setError("Failed to generate summary"); }
        finally { setLoading(false); }
    }

    if (!summary && !loading) {
        return (
            <div className="card" style={{ padding: "48px", textAlign: "center" }}>
                <FileText size={40} color="var(--text-muted)" style={{ margin: "0 auto 16px", display: "block" }} />
                <h3 style={{ fontWeight: 600, marginBottom: "8px" }}>AI Case Summary</h3>
                <p style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "20px" }}>
                    Generate a comprehensive summary covering parties, legal issues, clauses, and verdict.
                </p>
                <button className="btn-primary" onClick={generate}>Generate Summary</button>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="card" style={{ padding: "48px", textAlign: "center" }}>
                <Loader2 size={32} color="var(--primary)" className="animate-spin" style={{ margin: "0 auto 16px", display: "block" }} />
                <p style={{ color: "var(--text-muted)" }}>Analysing case with GPT-4o...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="card" style={{ padding: "32px", textAlign: "center", borderColor: "rgba(239,68,68,0.3)" }}>
                <p style={{ color: "#ef4444", marginBottom: "16px" }}>{error}</p>
                <button className="btn-secondary" onClick={generate}>Try Again</button>
            </div>
        );
    }

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {FIELDS.map(({ key, label, icon: Icon }) => (
                <div key={key} className="card" style={{ padding: "20px 24px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                        <Icon size={15} color="var(--primary)" />
                        <h3 style={{ fontSize: "14px", fontWeight: 600, color: "var(--primary)" }}>{label}</h3>
                    </div>
                    <p style={{ fontSize: "14px", color: "var(--text-secondary)", lineHeight: 1.7 }}>
                        {summary![key]}
                    </p>
                </div>
            ))}
            <button className="btn-secondary" onClick={generate} style={{ alignSelf: "flex-start" }}>
                Regenerate
            </button>
        </div>
    );
}
