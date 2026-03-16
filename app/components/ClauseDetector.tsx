"use client";
import { useState } from "react";
import { Loader2, Shield } from "lucide-react";
import type { ClauseResult } from "@/lib/validators/clauseSchema";

const RISK_BADGE: Record<string, string> = {
    Low: "badge-low", Medium: "badge-medium", High: "badge-high"
};

export function ClauseDetector({ caseId }: { caseId: string }) {
    const [result, setResult] = useState<ClauseResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function detect() {
        setLoading(true); setError(null);
        try {
            const res = await fetch("/api/clause-detect", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ caseId, userId: "demo-user" }),
            });
            const data = await res.json();
            if (!res.ok) { setError(data.error); return; }
            setResult(data);
        } catch { setError("Clause detection failed"); }
        finally { setLoading(false); }
    }

    if (!result && !loading) {
        return (
            <div className="card" style={{ padding: "48px", textAlign: "center" }}>
                <Shield size={40} color="var(--text-muted)" style={{ margin: "0 auto 16px", display: "block" }} />
                <h3 style={{ fontWeight: 600, marginBottom: "8px" }}>Clause Detection Engine</h3>
                <p style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "20px" }}>
                    Automatically detect and assess all legal clauses with risk ratings.
                </p>
                <button className="btn-primary" onClick={detect}>Detect Clauses</button>
            </div>
        );
    }

    if (loading) return (
        <div className="card" style={{ padding: "48px", textAlign: "center" }}>
            <Loader2 size={32} color="var(--primary)" className="animate-spin" style={{ margin: "0 auto 16px", display: "block" }} />
            <p style={{ color: "var(--text-muted)" }}>Scanning for legal clauses...</p>
        </div>
    );

    if (error) return (
        <div className="card" style={{ padding: "32px", textAlign: "center" }}>
            <p style={{ color: "#ef4444", marginBottom: "16px" }}>{error}</p>
            <button className="btn-secondary" onClick={detect}>Retry</button>
        </div>
    );

    const clauses = result?.clauses ?? [];

    return (
        <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <h3 style={{ fontWeight: 600 }}>{clauses.length} Clauses Detected</h3>
                <button className="btn-secondary" onClick={detect} style={{ fontSize: "12px", padding: "6px 14px" }}>Re-scan</button>
            </div>
            {clauses.length === 0 ? (
                <div className="card" style={{ padding: "32px", textAlign: "center", color: "var(--text-muted)" }}>
                    No significant clauses detected
                </div>
            ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "16px" }}>
                    {clauses.map((clause, i) => (
                        <div key={i} className="card" style={{ padding: "20px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                                <h4 style={{ fontSize: "14px", fontWeight: 600 }}>{clause.clause_type}</h4>
                                <span className={RISK_BADGE[clause.risk_level] ?? "badge-medium"}
                                    style={{ padding: "2px 8px", borderRadius: "999px", fontSize: "11px", fontWeight: 600, flexShrink: 0, marginLeft: "8px" }}>
                                    {clause.risk_level} Risk
                                </span>
                            </div>
                            <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "10px", lineHeight: 1.6 }}>
                                {clause.text.slice(0, 200)}{clause.text.length > 200 ? "..." : ""}
                            </p>
                            <div style={{
                                background: "rgba(177,18,38,0.08)", border: "1px solid rgba(177,18,38,0.15)",
                                borderRadius: "6px", padding: "8px 12px", fontSize: "12px", color: "var(--text-secondary)"
                            }}>
                                💡 {clause.recommendation}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
