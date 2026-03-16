"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { UploadDropzone } from "@/app/components/UploadDropzone";
import { FolderOpen, Clock, CheckCircle, XCircle, Upload, Trash2 } from "lucide-react";

interface CaseItem {
    id: string; title: string; fileName: string;
    status: "PROCESSING" | "READY" | "FAILED"; createdAt: string;
}

const STATUS_CONFIG = {
    PROCESSING: { icon: Clock, label: "Processing", cls: "status-processing" },
    READY: { icon: CheckCircle, label: "Ready", cls: "status-ready" },
    FAILED: { icon: XCircle, label: "Failed", cls: "status-failed" },
};

export default function CasesPage() {
    const [cases, setCases] = useState<CaseItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [showUpload, setShowUpload] = useState(false);

    const load = () => {
        fetch("/api/cases").then(r => r.json())
            .then(d => { setCases(d.cases ?? []); setLoading(false); })
            .catch(() => setLoading(false));
    };

    const handleDelete = async (caseId: string) => {
        if (!confirm("Are you sure you want to delete this case? This cannot be undone.")) return;

        // Optimistic UI update
        setCases(prev => prev.filter(c => c.id !== caseId));

        try {
            await fetch(`/api/cases/${caseId}`, { method: "DELETE" });
        } catch (e) {
            console.error(e);
            load(); // Reload if deletion failed
        }
    };

    useEffect(() => { load(); }, []);

    return (
        <div className="animate-fade-in">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px" }}>
                <div>
                    <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "28px", fontWeight: 700, marginBottom: "6px" }}>
                        Case Files
                    </h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>Upload and manage legal case documents</p>
                </div>
                <button className="btn-primary" onClick={() => setShowUpload(v => !v)}
                    style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Upload size={15} /> {showUpload ? "Cancel" : "Upload Case"}
                </button>
            </div>

            {showUpload && (
                <div className="card" style={{ padding: "28px", marginBottom: "28px" }}>
                    <h2 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "16px" }}>Upload New Case</h2>
                    <UploadDropzone />
                </div>
            )}

            <div className="card" style={{ padding: "0", overflow: "hidden" }}>
                {loading ? (
                    <div style={{ textAlign: "center", padding: "64px", color: "var(--text-muted)" }}>
                        <div className="loader animate-spin" style={{ margin: "0 auto 12px" }} />
                        Loading cases...
                    </div>
                ) : cases.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "80px 32px" }}>
                        <FolderOpen size={48} color="var(--text-muted)" style={{ margin: "0 auto 16px", display: "block" }} />
                        <h3 style={{ fontWeight: 600, marginBottom: "8px" }}>No cases uploaded</h3>
                        <p style={{ color: "var(--text-muted)", marginBottom: "20px", fontSize: "14px" }}>
                            Upload your first legal case to get started
                        </p>
                        <button className="btn-primary" onClick={() => setShowUpload(true)}>Upload a Case</button>
                    </div>
                ) : (
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ borderBottom: "1px solid var(--border)" }}>
                                {["Case Title", "File", "Status", "Date", ""].map(h => (
                                    <th key={h} style={{
                                        padding: "14px 20px", textAlign: "left", fontSize: "12px",
                                        fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em"
                                    }}>
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {cases.map((c, i) => {
                                const cfg = STATUS_CONFIG[c.status];
                                const Icon = cfg.icon;
                                return (
                                    <tr key={c.id} style={{
                                        borderBottom: i < cases.length - 1 ? "1px solid var(--border)" : "none",
                                        transition: "background 0.15s"
                                    }}
                                        onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.02)")}
                                        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                                        <td style={{ padding: "16px 20px", fontWeight: 500 }}>{c.title}</td>
                                        <td style={{ padding: "16px 20px", color: "var(--text-muted)", fontSize: "13px" }}>{c.fileName}</td>
                                        <td style={{ padding: "16px 20px" }}>
                                            <span className={cfg.cls} style={{
                                                display: "inline-flex", alignItems: "center", gap: "4px",
                                                padding: "3px 10px", borderRadius: "999px", fontSize: "11px", fontWeight: 600
                                            }}>
                                                <Icon size={11} /> {cfg.label}
                                            </span>
                                        </td>
                                        <td style={{ padding: "16px 20px", color: "var(--text-muted)", fontSize: "13px" }}>
                                            {new Date(c.createdAt).toLocaleDateString()}
                                        </td>
                                        <td style={{ padding: "16px 20px" }}>
                                            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                                <Link href={`/case/${c.id}`} style={{ textDecoration: "none" }}>
                                                    <button className="btn-secondary" style={{ padding: "6px 14px", fontSize: "12px" }}>
                                                        Open →
                                                    </button>
                                                </Link>
                                                <button
                                                    className="btn-secondary"
                                                    onClick={() => handleDelete(c.id)}
                                                    title="Delete Case"
                                                    style={{ padding: "6px 10px", color: "var(--text-muted)", background: "transparent", border: "1px solid var(--border)", transition: "all 0.2s" }}
                                                    onMouseEnter={e => { e.currentTarget.style.color = "var(--primary)"; e.currentTarget.style.borderColor = "var(--primary)"; }}
                                                    onMouseLeave={e => { e.currentTarget.style.color = "var(--text-muted)"; e.currentTarget.style.borderColor = "var(--border)"; }}
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
