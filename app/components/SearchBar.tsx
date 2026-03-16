"use client";
import { useState } from "react";
import { Search, Loader2 } from "lucide-react";

interface SearchResult {
    answer: string;
    sources: { chunkIndex: number; excerpt: string }[];
}

export function SearchBar({ caseId }: { caseId: string }) {
    const [query, setQuery] = useState("");
    const [result, setResult] = useState<SearchResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const EXAMPLE_QUERIES = [
        "Show arbitration clause", "Find breach of contract arguments",
        "What precedents are cited?", "Jurisdiction challenge points",
    ];

    async function search(q?: string) {
        const searchQuery = q ?? query;
        if (!searchQuery.trim()) return;
        if (q) setQuery(q);
        setLoading(true); setError(null);
        try {
            const res = await fetch("/api/search", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ caseId, query: searchQuery, userId: "demo-user" }),
            });
            const data = await res.json();
            if (!res.ok) { setError(data.error); return; }
            setResult(data);
        } catch { setError("Search failed"); }
        finally { setLoading(false); }
    }

    return (
        <div>
            <div style={{ position: "relative", marginBottom: "12px" }}>
                <Search size={16} color="var(--text-muted)"
                    style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)" }} />
                <input className="input-base" value={query} onChange={e => setQuery(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && search()}
                    placeholder="Ask anything about this case..."
                    style={{ paddingLeft: "42px", paddingRight: "120px", height: "46px" }} />
                <button className="btn-primary" onClick={() => search()}
                    disabled={loading || !query.trim()}
                    style={{
                        position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)",
                        padding: "6px 16px", fontSize: "13px", opacity: loading || !query.trim() ? 0.6 : 1
                    }}>
                    {loading ? <Loader2 size={14} className="animate-spin" /> : "Search"}
                </button>
            </div>

            {/* Example queries */}
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "24px" }}>
                {EXAMPLE_QUERIES.map(q => (
                    <button key={q} onClick={() => search(q)}
                        style={{
                            background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-muted)",
                            borderRadius: "999px", padding: "4px 12px", fontSize: "12px", cursor: "pointer", transition: "all 0.15s"
                        }}
                        onMouseEnter={e => { (e.currentTarget).style.borderColor = "var(--primary)"; (e.currentTarget).style.color = "white"; }}
                        onMouseLeave={e => { (e.currentTarget).style.borderColor = "var(--border)"; (e.currentTarget).style.color = "var(--text-muted)"; }}>
                        {q}
                    </button>
                ))}
            </div>

            {error && (
                <div style={{ padding: "14px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", color: "#ef4444", fontSize: "13px" }}>
                    {error}
                </div>
            )}

            {result && (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    <div className="card" style={{ padding: "24px" }}>
                        <h4 style={{ fontSize: "13px", fontWeight: 600, color: "var(--primary)", marginBottom: "12px" }}>AI Answer</h4>
                        <p style={{ fontSize: "14px", lineHeight: 1.7, color: "var(--text-secondary)", whiteSpace: "pre-wrap" }}>{result.answer}</p>
                    </div>
                    {result.sources.length > 0 && (
                        <div>
                            <h4 style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-muted)", marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                                Source Excerpts
                            </h4>
                            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                {result.sources.map((s, i) => (
                                    <div key={i} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "8px", padding: "12px 16px" }}>
                                        <div style={{ fontSize: "11px", color: "var(--primary)", marginBottom: "4px", fontWeight: 600 }}>Chunk #{s.chunkIndex + 1}</div>
                                        <p style={{ fontSize: "12px", color: "var(--text-muted)", lineHeight: 1.5 }}>{s.excerpt}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
