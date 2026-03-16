"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard, FolderOpen, Search, Swords,
    ShieldAlert, MessageSquare, BarChart3, Scale
} from "lucide-react";

const NAV_ITEMS = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/cases", label: "Cases", icon: FolderOpen },
    { href: "/search", label: "Search", icon: Search },
    { href: "/strategy", label: "Strategy", icon: Swords },
    { href: "/risk", label: "Risk Analyzer", icon: ShieldAlert },
    { href: "/chat", label: "Legal Chat", icon: MessageSquare },
    { href: "/admin", label: "Admin", icon: BarChart3 },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <aside style={{
            position: "fixed", left: 0, top: 0, bottom: 0, width: "240px",
            background: "#111111", borderRight: "1px solid var(--border)",
            display: "flex", flexDirection: "column", zIndex: 50
        }}>
            {/* Logo */}
            <div style={{ padding: "28px 24px 20px", borderBottom: "1px solid var(--border)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{
                        width: "36px", height: "36px", background: "var(--primary)",
                        borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center",
                        boxShadow: "var(--glow)"
                    }}>
                        <Scale size={20} color="white" />
                    </div>
                    <div>
                        <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: "18px", color: "white" }}>
                            Justice AI
                        </div>
                        <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "1px" }}>Legal Intelligence</div>
                    </div>
                </div>
            </div>

            {/* Nav */}
            <nav style={{ flex: 1, padding: "16px 12px", display: "flex", flexDirection: "column", gap: "4px" }}>
                {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                    const isActive = pathname === href || pathname.startsWith(href + "/");
                    return (
                        <Link key={href} href={href} style={{ textDecoration: "none" }}>
                            <div style={{
                                display: "flex", alignItems: "center", gap: "12px",
                                padding: "10px 12px", borderRadius: "8px", cursor: "pointer",
                                background: isActive ? "rgba(177,18,38,0.15)" : "transparent",
                                borderLeft: isActive ? "2px solid var(--primary)" : "2px solid transparent",
                                color: isActive ? "white" : "var(--text-secondary)",
                                fontSize: "14px", fontWeight: isActive ? 600 : 400,
                                transition: "all 0.15s",
                            }}
                                onMouseEnter={e => {
                                    if (!isActive) {
                                        (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.05)";
                                        (e.currentTarget as HTMLDivElement).style.color = "white";
                                    }
                                }}
                                onMouseLeave={e => {
                                    if (!isActive) {
                                        (e.currentTarget as HTMLDivElement).style.background = "transparent";
                                        (e.currentTarget as HTMLDivElement).style.color = "var(--text-secondary)";
                                    }
                                }}>
                                <Icon size={16} />
                                {label}
                            </div>
                        </Link>
                    );
                })}
            </nav>

        </aside>
    );
}
