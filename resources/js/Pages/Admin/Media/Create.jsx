import React, { useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { UploadCloud } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function MediaCreate() {
    const inputRef = useRef(null);
    const [dragging, setDragging] = useState(false);
    const [files, setFiles] = useState([]);
    const [uploading, setUploading] = useState(false);

    const pickFiles = (fileList) => {
        const arr = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
        setFiles(arr);
    };

    const upload = (e) => {
        e.preventDefault();
        if (files.length === 0) return;
        setUploading(true);
        const formData = new FormData();
        files.forEach((file) => formData.append('files[]', file));
        router.post('/admin/media', formData, {
            forceFormData: true,
            onFinish: () => setUploading(false),
        });
    };

    return (
        <AdminLayout title="Upload New Media">
            <Head title="Add Media File — Auliro Admin" />

            <div style={{ marginBottom: 14 }}>
                <Link href="/admin/media" className="adm-btn adm-btn-secondary">← Back to Media Library</Link>
            </div>

            <form onSubmit={upload} style={{ maxWidth: 820 }}>
                <div
                    className={`adm-dropzone ${dragging ? 'dragging' : ''}`}
                    onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                        e.preventDefault();
                        setDragging(false);
                        pickFiles(e.dataTransfer.files);
                    }}
                >
                    <UploadCloud size={42} color="#8C8F94" style={{ margin: '0 auto 12px' }} />
                    <h2 style={{ fontSize: 20, fontWeight: 400, margin: '0 0 8px' }}>Drop files to upload</h2>
                    <p style={{ color: 'var(--adm-muted)', margin: '0 0 16px' }}>or</p>
                    <input
                        ref={inputRef}
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                        style={{ display: 'none' }}
                        onChange={(e) => pickFiles(e.target.files)}
                    />
                    <button type="button" className="adm-btn adm-btn-secondary" onClick={() => inputRef.current?.click()}>
                        Select Files
                    </button>
                    <p style={{ fontSize: 12, color: 'var(--adm-muted)', marginTop: 18 }}>
                        Maximum upload file size: 10 MB per image (JPG, PNG, WebP, GIF, SVG). Up to 20 files at once.
                    </p>
                </div>

                {files.length > 0 && (
                    <div className="adm-panel" style={{ marginTop: 16 }}>
                        <div className="adm-panel-head">
                            <span>Selected Files ({files.length})</span>
                            <button type="submit" className="adm-btn" disabled={uploading}>
                                {uploading ? 'Uploading...' : `Upload ${files.length} File(s)`}
                            </button>
                        </div>
                        <div className="adm-panel-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 10 }}>
                            {files.map((f, idx) => (
                                <div key={idx} style={{ border: '1px solid #ddd', padding: 6, fontSize: 11, textAlign: 'center' }}>
                                    <img
                                        src={URL.createObjectURL(f)}
                                        alt={f.name}
                                        style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', marginBottom: 4 }}
                                    />
                                    <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.name}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </form>
        </AdminLayout>
    );
}
