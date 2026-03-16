import { AlertTriangle } from "lucide-react";

export function DisclaimerBanner() {
    return (
        <div className="disclaimer-banner">
            <AlertTriangle size={13} color="#B11226" style={{ flexShrink: 0 }} />
            <span>
                <strong style={{ color: "var(--text-secondary)" }}>AI-generated analysis.</strong>{" "}
                Not a substitute for professional legal judgment. Always verify with a qualified lawyer.
            </span>
        </div>
    );
}
