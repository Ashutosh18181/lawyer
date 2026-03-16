"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { FolderOpen, Search, Swords, ShieldAlert, Clock, CheckCircle, XCircle, Plus, TrendingUp } from "lucide-react";

interface CaseItem {
    id: string;
    title: string;
    fileName: string;
    status: "PROCESSING" | "READY" | "FAILED";
    createdAt: string;
}

const STATS = [
    { label: "Total Cases", value: "0", icon: FolderOpen, color: "#B11226" },
    { label: "AI Searches", value: "0", icon: Search, color: "#8B5CF6" },
    { label: "Strategies Built", value: "0", icon: Swords, color: "#0EA5E9" },
    { label: "Risk Reports", value: "0", icon: ShieldAlert, color: "#F59E0B" },
];

export default function DashboardPage() {
    const [cases, setCases] = useState<CaseItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/cases")
            .then(r => r.json())
            .then(d => { setCases(d.cases ?? []); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <div style={{ marginBottom: "32px" }}>
                <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "32px", fontWeight: 700, marginBottom: "8px" }}>
                    Legal Intelligence Dashboard
                </h1>
                <p style={{ color: "var(--text-secondary)", fontSize: "15px" }}>
                    AI-powered case analysis for courtroom advantage
                </p>
            </div>

            {/* Stats Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "32px" }}>
                {STATS.map(({ label, value, icon: Icon, color }) => (
                    <div key={label} className="card" style={{ padding: "20px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                            <div>
                                <div style={{ fontSize: "28px", fontWeight: 700, marginBottom: "4px" }}>{value}</div>
                                <div style={{ fontSize: "13px", color: "var(--text-secondary)" }}>{label}</div>
                            </div>
                            <div style={{ background: `${color}20`, padding: "10px", borderRadius: "8px" }}>
                                <Icon size={20} color={color} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent cases + Quick actions */}
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "24px" }}>
                {/* Recent Cases */}
                <div className="card" style={{ padding: "24px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                        <h2 style={{ fontSize: "18px", fontWeight: 600 }}>Recent Cases</h2>
                        <Link href="/cases" style={{ textDecoration: "none" }}>
                            <span style={{ fontSize: "13px", color: "var(--primary)", cursor: "pointer" }}>View all →</span>
                        </Link>
                    </div>

                    {loading ? (
                        <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text-muted)" }}>
                            <div className="loader animate-spin" style={{ margin: "0 auto 12px" }} />
                            Loading...
                        </div>
                    ) : cases.length === 0 ? (
                        <div style={{ textAlign: "center", padding: "48px 0" }}>
                            <FolderOpen size={40} color="var(--text-muted)" style={{ margin: "0 auto 12px", display: "block" }} />
                            <p style={{ color: "var(--text-muted)", marginBottom: "16px" }}>No cases yet</p>
                            <Link href="/cases">
                                <button className="btn-primary">Upload First Case</button>
                            </Link>
                        </div>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                            {cases.slice(0, 5).map((c) => (
                                <Link key={c.id} href={`/case/${c.id}`} style={{ textDecoration: "none" }}>
                                    <div style={{
                                        display: "flex", alignItems: "center", justifyContent: "space-between",
                                        padding: "12px 16px", background: "var(--bg-base)", borderRadius: "8px",
                                        border: "1px solid var(--border)", cursor: "pointer",
                                        transition: "border-color 0.15s"
                                    }}
                                        onMouseEnter={e => (e.currentTarget.style.borderColor = "rgba(177,18,38,0.4)")}
                                        onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--border)")}>
                                        <div>
                                            <div style={{ fontWeight: 500, fontSize: "14px", marginBottom: "2px" }}>{c.title}</div>
                                            <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                                                {new Date(c.createdAt).toLocaleDateString()}
                                            </div>
                                        </div>
                                        <StatusBadge status={c.status} />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* Quick Actions */}
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    <div className="card" style={{ padding: "24px" }}>
                        <h2 style={{ fontSize: "18px", fontWeight: 600, marginBottom: "16px" }}>Quick Actions</h2>
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            {[
                                { href: "/cases", label: "Upload New Case", icon: Plus, color: "var(--primary)" },
                                { href: "/search", label: "Search Cases", icon: Search, color: "#8B5CF6" },
                                { href: "/strategy", label: "Build Strategy", icon: Swords, color: "#0EA5E9" },
                                { href: "/risk", label: "Run Risk Analysis", icon: ShieldAlert, color: "#F59E0B" },
                            ].map(({ href, label, icon: Icon, color }) => (
                                <Link key={href} href={href} style={{ textDecoration: "none" }}>
                                    <div style={{
                                        display: "flex", alignItems: "center", gap: "10px",
                                        padding: "12px", borderRadius: "8px", border: "1px solid var(--border)",
                                        cursor: "pointer", transition: "border-color 0.15s, background 0.15s"
                                    }}
                                        onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = color; (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.03)"; }}
                                        onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLDivElement).style.background = "transparent"; }}>
                                        <div style={{ background: `${color}20`, padding: "6px", borderRadius: "6px" }}>
                                            <Icon size={14} color={color} />
                                        </div>
                                        <span style={{ fontSize: "13px", fontWeight: 500 }}>{label}</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Tip card */}
                    <div className="card" style={{ padding: "20px", borderColor: "rgba(177,18,38,0.2)" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                            <TrendingUp size={16} color="var(--primary)" />
                            <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--primary)" }}>Pro Tip</span>
                        </div>
                        <p style={{ fontSize: "12px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                            Upload the opposing case first to detect weaknesses in their arguments before building your strategy.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    const config = {
        PROCESSING: { icon: Clock, label: "Processing", cls: "status-processing" },
        READY: { icon: CheckCircle, label: "Ready", cls: "status-ready" },
        FAILED: { icon: XCircle, label: "Failed", cls: "status-failed" },
    }[status] ?? { icon: Clock, label: status, cls: "status-processing" };

    const Icon = config.icon;
    return (
        <span className={config.cls} style={{ display: "flex", alignItems: "center", gap: "4px", padding: "3px 8px", borderRadius: "999px", fontSize: "11px", fontWeight: 600 }}>
            <Icon size={11} />
            {config.label}
        </span>
    );
}
