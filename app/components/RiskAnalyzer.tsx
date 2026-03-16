"use client";
import { useState } from "react";
import { Loader2, ShieldAlert } from "lucide-react";
import type { RiskResult } from "@/lib/validators/riskSchema";

const COLORS = { Low: "#22c55e", Medium: "#eab308", High: "#ef4444", Critical: "#B11226" };
const BADGE_CLS = { Low: "badge-low", Medium: "badge-medium", High: "badge-high", Critical: "badge-critical" };

export function RiskAnalyzer({ caseId }: { caseId: string }) {
    const [result, setResult] = useState<RiskResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function analyse() {
        setLoading(true); setError(null);
        try {
            const res = await fetch("/api/risk", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ caseId, userId: "demo-user" }),
            });
            const data = await res.json();
            if (!res.ok) { setError(data.error); return; }
            setResult(data);
        } catch { setError("Risk analysis failed"); }
        finally { setLoading(false); }
    }

    if (!result && !loading) return (
        <div className="card" style={{ padding: "48px", textAlign: "center" }}>
            <ShieldAlert size={40} color="var(--text-muted)" style={{ margin: "0 auto 16px", display: "block" }} />
            <h3 style={{ fontWeight: 600, marginBottom: "8px" }}>Risk Analyzer</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "20px" }}>
                AI evaluates legal exposure and estimates risk factors.
            </p>
            <button className="btn-primary" onClick={analyse}>Run Risk Analysis</button>
        </div>
    );

    if (loading) return (
        <div className="card" style={{ padding: "48px", textAlign: "center" }}>
            <Loader2 size={32} color="var(--primary)" className="animate-spin" style={{ margin: "0 auto 16px", display: "block" }} />
            <p style={{ color: "var(--text-muted)" }}>Evaluating legal exposure...</p>
        </div>
    );

    if (error) return (
        <div className="card" style={{ padding: "32px", textAlign: "center" }}>
            <p style={{ color: "#ef4444", marginBottom: "16px" }}>{error}</p>
            <button className="btn-secondary" onClick={analyse}>Retry</button>
        </div>
    );

    const color = COLORS[result!.riskLevel] ?? "#eab308";
    const score = result!.riskScore;

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {/* Risk score */}
            <div className="card" style={{ padding: "28px", display: "flex", alignItems: "center", gap: "32px" }}>
                {/* Circular meter */}
                <div style={{ position: "relative", flexShrink: 0 }}>
                    <svg width="120" height="120" viewBox="0 0 120 120">
                        <circle cx="60" cy="60" r="50" fill="none" stroke="var(--border)" strokeWidth="10" />
                        <circle cx="60" cy="60" r="50" fill="none" stroke={color} strokeWidth="10"
                            strokeDasharray={`${2 * Math.PI * 50}`}
                            strokeDashoffset={`${2 * Math.PI * 50 * (1 - score / 100)}`}
                            strokeLinecap="round"
                            transform="rotate(-90 60 60)"
                            style={{ transition: "stroke-dashoffset 1s ease" }} />
                    </svg>
                    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                        <div style={{ fontSize: "26px", fontWeight: 700, color }}>{score}</div>
                        <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>/ 100</div>
                    </div>
                </div>

                <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                        <h3 style={{ fontSize: "20px", fontWeight: 700 }}>Risk Level: {result!.riskLevel}</h3>
                        <span className={BADGE_CLS[result!.riskLevel] ?? "badge-medium"}
                            style={{ padding: "3px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: 600 }}>
                            {result!.riskLevel}
                        </span>
                    </div>
                    <p style={{ fontSize: "14px", color: "var(--text-secondary)", lineHeight: 1.6 }}>{result!.summary}</p>
                </div>
            </div>

            {/* Risk factors */}
            <div>
                <h4 style={{ fontWeight: 600, marginBottom: "12px" }}>Risk Factors</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {result!.factors.map((f, i) => (
                        <div key={i} className="card" style={{ padding: "16px 20px", display: "flex", alignItems: "flex-start", gap: "14px" }}>
                            <span className={BADGE_CLS[f.impact] ?? "badge-medium"}
                                style={{ padding: "2px 8px", borderRadius: "999px", fontSize: "11px", fontWeight: 600, flexShrink: 0, marginTop: "2px" }}>
                                {f.impact}
                            </span>
                            <div>
                                <div style={{ fontWeight: 600, fontSize: "14px", marginBottom: "3px" }}>{f.factor}</div>
                                <div style={{ fontSize: "13px", color: "var(--text-muted)" }}>{f.description}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recommendations */}
            {result!.recommendations.length > 0 && (
                <div>
                    <h4 style={{ fontWeight: 600, marginBottom: "12px" }}>Recommendations</h4>
                    <div className="card" style={{ padding: "20px 24px" }}>
                        <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
                            {result!.recommendations.map((r, i) => (
                                <li key={i} style={{ display: "flex", gap: "8px", fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                                    <span style={{ color: "var(--primary)", fontWeight: 700 }}>→</span> {r}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            <button className="btn-secondary" onClick={analyse} style={{ alignSelf: "flex-start" }}>Re-analyse</button>
        </div>
    );
}
