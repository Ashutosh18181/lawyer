import { db } from "@/lib/db";
import Link from "next/link";
import { Swords } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function GlobalStrategy() {
    const cases = await db.case.findMany({
        where: { userId: "demo-user", status: "READY" },
        orderBy: { createdAt: "desc" }
    });

    return (
        <div style={{ padding: "40px" }}>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "32px", fontWeight: 700, marginBottom: "8px" }}>
                Argument Builder
            </h1>
            <p style={{ color: "var(--text-muted)", marginBottom: "32px" }}>
                Select a processed case to generate litigation strategies.
            </p>

            {cases.length === 0 ? (
                <div className="card" style={{ padding: "40px", textAlign: "center" }}>
                    <Swords size={32} color="var(--text-muted)" style={{ margin: "0 auto 16px" }} />
                    <p style={{ color: "var(--text-muted)" }}>No processed cases available. Upload a case first.</p>
                    <Link href="/cases" style={{ display: "inline-block", marginTop: "16px", color: "var(--primary)", fontWeight: 600 }}>Go to Cases</Link>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {cases.map(c => (
                        <Link key={c.id} href={`/case/${c.id}?tab=Strategy`} style={{ textDecoration: "none" }}>
                            <div className="card" style={{ padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", transition: "all 0.2s" }}
                                onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "var(--primary)"; }}
                                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border)"; }}>
                                <div style={{ fontWeight: 600, fontSize: "16px", color: "white" }}>{c.title}</div>
                                <div style={{ color: "var(--primary)", fontSize: "14px", fontWeight: 500 }}>Build Strategy →</div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
