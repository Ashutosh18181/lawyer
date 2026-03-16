"use client";
import { useState, useRef, useEffect } from "react";
import { Send, Loader2, MessageSquare, Bot, User } from "lucide-react";

interface Message { role: "user" | "assistant"; content: string; }

export function LegalChat({ caseId }: { caseId: string }) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const endRef = useRef<HTMLDivElement>(null);

    useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

    async function send() {
        if (!input.trim() || loading) return;
        const userMsg: Message = { role: "user", content: input };
        const newMessages = [...messages, userMsg];
        setMessages(newMessages);
        setInput("");
        setLoading(true);

        try {
            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ caseId, messages: newMessages, userId: "demo-user" }),
            });

            if (!res.ok || !res.body) {
                setMessages(m => [...m, { role: "assistant", content: "Error: Could not get response." }]);
                return;
            }

            // Stream response
            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let assistantMsg = "";
            setMessages(m => [...m, { role: "assistant", content: "" }]);

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                assistantMsg += decoder.decode(value, { stream: true });
                setMessages(m => {
                    const updated = [...m];
                    updated[updated.length - 1] = { role: "assistant", content: assistantMsg };
                    return updated;
                });
            }
        } catch {
            setMessages(m => [...m, { role: "assistant", content: "Network error. Please try again." }]);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "600px" }}>
            {/* Messages */}
            <div className="card" style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
                {messages.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "60px 32px", color: "var(--text-muted)" }}>
                        <MessageSquare size={40} style={{ margin: "0 auto 16px", display: "block" }} />
                        <h3 style={{ fontWeight: 600, marginBottom: "8px", color: "var(--text-secondary)" }}>Legal Research Assistant</h3>
                        <p style={{ fontSize: "14px" }}>Ask any question about this case document</p>
                        <div style={{ display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap", marginTop: "16px" }}>
                            {["Summarize the key risks", "What are the main legal arguments?", "Explain the arbitration clause"].map(q => (
                                <button key={q} onClick={() => { setInput(q); }}
                                    style={{
                                        background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-muted)",
                                        borderRadius: "999px", padding: "6px 14px", fontSize: "12px", cursor: "pointer"
                                    }}>
                                    {q}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    messages.map((msg, i) => (
                        <div key={i} style={{
                            display: "flex", gap: "12px", alignItems: "flex-start",
                            justifyContent: msg.role === "user" ? "flex-end" : "flex-start"
                        }}>
                            {msg.role === "assistant" && (
                                <div style={{
                                    width: "32px", height: "32px", background: "rgba(177,18,38,0.15)", border: "1px solid rgba(177,18,38,0.3)",
                                    borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                                }}>
                                    <Bot size={14} color="var(--primary)" />
                                </div>
                            )}
                            <div style={{
                                maxWidth: "75%", padding: "12px 16px", borderRadius: "12px", fontSize: "14px", lineHeight: 1.6,
                                background: msg.role === "user" ? "var(--primary)" : "var(--bg-card)",
                                color: msg.role === "user" ? "white" : "var(--text-secondary)",
                                border: msg.role === "user" ? "none" : "1px solid var(--border)",
                                whiteSpace: "pre-wrap",
                            }}>
                                {msg.content || <Loader2 size={14} className="animate-spin" />}
                            </div>
                            {msg.role === "user" && (
                                <div style={{
                                    width: "32px", height: "32px", background: "var(--bg-card)", border: "1px solid var(--border)",
                                    borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                                }}>
                                    <User size={14} color="var(--text-muted)" />
                                </div>
                            )}
                        </div>
                    ))
                )}
                <div ref={endRef} />
            </div>

            {/* Input */}
            <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                <input className="input-base" value={input} onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
                    placeholder="Ask a legal question about this case..."
                    style={{ flex: 1 }} />
                <button className="btn-primary" onClick={send} disabled={loading || !input.trim()}
                    style={{ padding: "10px 16px", opacity: loading || !input.trim() ? 0.6 : 1 }}>
                    {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                </button>
            </div>
        </div>
    );
}
