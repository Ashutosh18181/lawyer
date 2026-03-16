"use client";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, FileText, X, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

function generateUploadId() {
    return `upload-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function UploadDropzone() {
    const router = useRouter();
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const onDrop = useCallback((accepted: File[]) => {
        setError(null);
        if (accepted[0]) setFile(accepted[0]);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { "application/pdf": [".pdf"] },
        maxSize: 25 * 1024 * 1024,
        multiple: false,
        onDropRejected: (files) => {
            const err = files[0]?.errors[0];
            if (err?.code === "file-too-large") setError("File exceeds 25MB limit.");
            else if (err?.code === "file-invalid-type") setError("Only PDF files are accepted.");
            else setError("Invalid file.");
        },
    });

    async function handleUpload() {
        if (!file) return;
        setUploading(true);
        setError(null);
        try {
            const uploadId = generateUploadId();
            const formData = new FormData();
            formData.append("file", file);
            formData.append("uploadId", uploadId);
            formData.append("userId", "demo-user");

            const res = await fetch("/api/upload", { method: "POST", body: formData });
            const data = await res.json();

            if (!res.ok) {
                setError(data.error ?? "Upload failed");
                return;
            }

            router.push(`/case/${data.caseId}`);
        } catch {
            setError("Upload failed. Please try again.");
        } finally {
            setUploading(false);
        }
    }

    return (
        <div>
            <div {...getRootProps()} style={{
                border: `2px dashed ${isDragActive ? "var(--primary)" : "var(--border)"}`,
                borderRadius: "12px",
                padding: "48px 32px",
                textAlign: "center",
                cursor: "pointer",
                background: isDragActive ? "rgba(177,18,38,0.05)" : "var(--bg-card)",
                transition: "all 0.2s",
                boxShadow: isDragActive ? "var(--glow)" : "none",
            }}>
                <input {...getInputProps()} />
                <UploadCloud size={40} color={isDragActive ? "var(--primary)" : "var(--text-muted)"}
                    style={{ margin: "0 auto 16px", display: "block", transition: "color 0.2s" }} />
                {file ? (
                    <div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "8px" }}>
                            <FileText size={18} color="var(--primary)" />
                            <span style={{ fontWeight: 600 }}>{file.name}</span>
                            <button onClick={e => { e.stopPropagation(); setFile(null); }}
                                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}>
                                <X size={14} />
                            </button>
                        </div>
                        <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                        </div>
                    </div>
                ) : (
                    <div>
                        <p style={{ fontSize: "16px", fontWeight: 500, marginBottom: "8px" }}>
                            {isDragActive ? "Drop your PDF here" : "Drag & drop a PDF case file"}
                        </p>
                        <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>or click to browse · Max 25MB</p>
                    </div>
                )}
            </div>

            {error && (
                <div style={{
                    marginTop: "12px", padding: "10px 14px", background: "rgba(239,68,68,0.1)",
                    border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", fontSize: "13px", color: "#ef4444"
                }}>
                    {error}
                </div>
            )}

            {file && (
                <button className="btn-primary" onClick={handleUpload} disabled={uploading}
                    style={{
                        marginTop: "16px", width: "100%", display: "flex", alignItems: "center",
                        justifyContent: "center", gap: "8px", opacity: uploading ? 0.7 : 1
                    }}>
                    {uploading ? <><Loader2 size={16} className="animate-spin" /> Processing...</> : "⚡ Analyse Case with AI"}
                </button>
            )}
        </div>
    );
}
