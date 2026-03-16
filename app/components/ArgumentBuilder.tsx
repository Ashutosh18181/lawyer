"use client";
import { useState } from "react";
import { Loader2, Swords } from "lucide-react";
import { DisclaimerBanner } from "./DisclaimerBanner";
import type { Strategy } from "@/lib/validators/strategySchema";

export function ArgumentBuilder({ caseId }: { caseId: string }) {
    const [side, setSide] = useState<"Plaintiff" | "Defendant">("Plaintiff");
    const [issue, setIssue] = useState("");
    const [jurisdiction, setJurisdiction] = useState("");
    const [result, setResult] = useState<Strategy | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function build() {
        if (!issue.trim()) return;
        setLoading(true); setError(null);
        try {
            const res = await fetch("/api/strategy", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ caseId, userId: "demo-user", side, issue, jurisdiction }),
            });
            const data = await res.json();
            if (!res.ok) { setError(data.error); return; }
            setResult(data);
        } catch { setError("Strategy generation failed"); }
        finally { setLoading(false); }
    }

    return (
        <div>
            <div className="card" style={{ padding: "24px", marginBottom: "20px" }}>
                <h3 style={{ fontWeight: 600, marginBottom: "20px" }}>Build Legal Strategy</h3>

                {/* Side selector */}
                <div style={{ marginBottom: "16px" }}>
                    <label style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Representing</label>
                    <div style={{ display: "flex", gap: "8px" }}>
                        {(["Plaintiff", "Defendant"] as const).map(s => (
                            <button key={s} onClick={() => setSide(s)}
                                style={{
                                    padding: "8px 20px", borderRadius: "8px", border: `1px solid ${side === s ? "var(--primary)" : "var(--border)"}`,
                                    background: side === s ? "rgba(177,18,38,0.15)" : "transparent",
                                    color: side === s ? "white" : "var(--text-muted)", cursor: "pointer",
                                    fontWeight: side === s ? 600 : 400, fontSize: "14px", transition: "all 0.15s",
                                    fontFamily: "'Inter', sans-serif"
                                }}>
                                {s}
                            </button>
                        ))}
                    </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>
                    <div>
                        <label style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Legal Issue *</label>
                        <input className="input-base" value={issue} onChange={e => setIssue(e.target.value)}
                            placeholder="e.g. Breach of contract, fraud..." />
                    </div>
                    <div>
                        <label style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Jurisdiction</label>
                        <input className="input-base" value={jurisdiction} onChange={e => setJurisdiction(e.target.value)}
                            placeholder="e.g. Delhi High Court, US Federal..." />
                    </div>
                </div>

                <button className="btn-primary" onClick={build} disabled={loading || !issue.trim()}
                    style={{ display: "flex", alignItems: "center", gap: "8px", opacity: loading || !issue.trim() ? 0.7 : 1 }}>
                    {loading ? <Loader2 size={15} className="animate-spin" /> : <Swords size={15} />}
                    {loading ? "Generating Strategy..." : "Generate Strategy"}
                </button>

                {error && <p style={{ marginTop: "12px", fontSize: "13px", color: "#ef4444" }}>{error}</p>}
            </div>

            {result && (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    <DisclaimerBanner />

                    {[
                        { label: "Formal Pleading", content: result.pleading },
                        { label: "Opening Statement", content: result.openingStatement },
                        { label: "Conclusion", content: result.conclusion },
                    ].map(({ label, content }) => (
                        <div key={label} className="card" style={{ padding: "20px 24px" }}>
                            <h4 style={{ fontSize: "13px", fontWeight: 600, color: "var(--primary)", marginBottom: "10px" }}>{label}</h4>
                            <p style={{ fontSize: "14px", color: "var(--text-secondary)", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{content}</p>
                        </div>
                    ))}

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                        {[
                            { label: "Key Arguments", items: result.keyArguments },
                            { label: "Rebuttals", items: result.rebuttals },
                            { label: "Defense Strategies", items: result.defenseStrategies },
                        ].filter(g => (g.items?.length ?? 0) > 0).map(({ label, items }) => (
                            <div key={label} className="card" style={{ padding: "20px 24px" }}>
                                <h4 style={{ fontSize: "13px", fontWeight: 600, color: "var(--primary)", marginBottom: "12px" }}>{label}</h4>
                                <ul style={{ paddingLeft: "0", listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
                                    {items.map((item, i) => (
                                        <li key={i} style={{ display: "flex", gap: "8px", fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                                            <span style={{ color: "var(--primary)", fontWeight: 700, flexShrink: 0 }}>→</span>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
