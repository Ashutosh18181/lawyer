"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Clock, CheckCircle, XCircle, Loader2, FileText, Shield, Search, Swords, AlertTriangle, MessageSquare } from "lucide-react";
import { DisclaimerBanner } from "@/app/components/DisclaimerBanner";
import { CaseSummary } from "@/app/components/CaseSummary";
import { ClauseDetector } from "@/app/components/ClauseDetector";
import { SearchBar } from "@/app/components/SearchBar";
import { ArgumentBuilder } from "@/app/components/ArgumentBuilder";
import { RiskAnalyzer } from "@/app/components/RiskAnalyzer";
import { LegalChat } from "@/app/components/LegalChat";

const TABS = [
    { id: "summary", label: "Summary", icon: FileText },
    { id: "clauses", label: "Clauses", icon: Shield },
    { id: "search", label: "Search", icon: Search },
    { id: "strategy", label: "Strategy", icon: Swords },
    { id: "risk", label: "Risk", icon: AlertTriangle },
    { id: "chat", label: "Chat", icon: MessageSquare },
];

interface CaseData { id: string; title: string; status: string; }

export default function CasePage() {
    const { id } = useParams<{ id: string }>();
    const [caseData, setCaseData] = useState<CaseData | null>(null);
    const [activeTab, setActiveTab] = useState("summary");
    const [pollInterval, setPollInterval] = useState<NodeJS.Timeout | null>(null);

    const fetchStatus = async () => {
        const res = await fetch(`/api/cases/${id}/status`);
        if (res.ok) {
            const data = await res.json();
            setCaseData(data);
            if (data.status === "READY" || data.status === "FAILED") {
                if (pollInterval) { clearInterval(pollInterval); setPollInterval(null); }
            }
        }
    };

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(fetchStatus, 3000);
        setPollInterval(interval);
        return () => clearInterval(interval);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    if (!caseData) {
        return (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", flexDirection: "column", gap: "16px" }}>
                <Loader2 size={32} color="var(--primary)" className="animate-spin" />
                <p style={{ color: "var(--text-muted)" }}>Loading case...</p>
            </div>
        );
    }

    const isReady = caseData.status === "READY";

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" }}>
                <div>
                    <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "26px", fontWeight: 700, marginBottom: "6px" }}>
                        {caseData.title}
                    </h1>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <StatusPill status={caseData.status} />
                        {caseData.status === "PROCESSING" && (
                            <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>
                                AI is processing your document...
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Processing skeleton */}
            {!isReady && caseData.status === "PROCESSING" && (
                <div className="card" style={{ padding: "48px", textAlign: "center" }}>
                    <div className="animate-pulse-red" style={{
                        width: "64px", height: "64px", borderRadius: "50%", background: "rgba(177,18,38,0.15)",
                        display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px"
                    }}>
                        <Loader2 size={28} color="var(--primary)" className="animate-spin" />
                    </div>
                    <h3 style={{ fontWeight: 600, marginBottom: "8px" }}>Processing your case</h3>
                    <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
                        Extracting text, generating embeddings, and preparing AI analysis...
                    </p>
                </div>
            )}

            {/* Failed state */}
            {caseData.status === "FAILED" && (
                <div className="card" style={{ padding: "48px", textAlign: "center", borderColor: "rgba(239,68,68,0.3)" }}>
                    <XCircle size={48} color="#ef4444" style={{ margin: "0 auto 16px", display: "block" }} />
                    <h3 style={{ fontWeight: 600, marginBottom: "8px" }}>Processing Failed</h3>
                    <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
                        Could not process this document. Please try uploading again.
                    </p>
                </div>
            )}

            {/* Tabs - only show when ready */}
            {isReady && (
                <>
                    {/* Tab nav */}
                    <div style={{ display: "flex", gap: "4px", borderBottom: "1px solid var(--border)", marginBottom: "24px" }}>
                        {TABS.map(({ id: tabId, label, icon: Icon }) => {
                            const isActive = activeTab === tabId;
                            return (
                                <button key={tabId} onClick={() => setActiveTab(tabId)}
                                    style={{
                                        display: "flex", alignItems: "center", gap: "6px", padding: "10px 16px",
                                        background: "none", border: "none", cursor: "pointer", fontSize: "13px",
                                        fontWeight: isActive ? 600 : 400,
                                        color: isActive ? "var(--primary)" : "var(--text-muted)",
                                        borderBottom: isActive ? "2px solid var(--primary)" : "2px solid transparent",
                                        marginBottom: "-1px", transition: "color 0.15s",
                                        fontFamily: "'Inter', sans-serif",
                                    }}>
                                    <Icon size={14} /> {label}
                                </button>
                            );
                        })}
                    </div>

                    {/* Disclaimer */}
                    <div style={{ marginBottom: "20px" }}>
                        <DisclaimerBanner />
                    </div>

                    {/* Tab content */}
                    <div className="animate-fade-in" key={activeTab}>
                        {activeTab === "summary" && <CaseSummary caseId={id} />}
                        {activeTab === "clauses" && <ClauseDetector caseId={id} />}
                        {activeTab === "search" && <SearchBar caseId={id} />}
                        {activeTab === "strategy" && <ArgumentBuilder caseId={id} />}
                        {activeTab === "risk" && <RiskAnalyzer caseId={id} />}
                        {activeTab === "chat" && <LegalChat caseId={id} />}
                    </div>
                </>
            )}
        </div>
    );
}

function StatusPill({ status }: { status: string }) {
    const cfg = {
        PROCESSING: { icon: Clock, label: "Processing", cls: "status-processing" },
        READY: { icon: CheckCircle, label: "Ready", cls: "status-ready" },
        FAILED: { icon: XCircle, label: "Failed", cls: "status-failed" },
    }[status] ?? { icon: Clock, label: status, cls: "status-processing" };
    const Icon = cfg.icon;
    return (
        <span className={cfg.cls} style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "4px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: 600 }}>
            <Icon size={12} /> {cfg.label}
        </span>
    );
}
