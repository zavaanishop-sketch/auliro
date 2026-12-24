import React, { useEffect, useRef, useState } from 'react';
import {
    AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, Eraser, Image as ImageIcon,
    Italic, Link2, List, ListOrdered, Quote, Redo2, Strikethrough, Underline, Undo2, Unlink,
} from 'lucide-react';

export default function RichTextEditor({ value = '', onChange, onInsertMedia, minHeight = 200, placeholder = 'Write description...' }) {
    const [mode, setMode] = useState('visual'); // 'visual' | 'code'
    const editorRef = useRef(null);

    // Keep contentEditable synced when switching back to visual or loading initial product
    useEffect(() => {
        if (mode === 'visual' && editorRef.current && editorRef.current.innerHTML !== (value || '')) {
            editorRef.current.innerHTML = value || '';
        }
    }, [mode, value]);

    const exec = (cmd, arg = null) => {
        if (mode !== 'visual') return;
        editorRef.current?.focus();
        document.execCommand(cmd, false, arg);
        onChange(editorRef.current?.innerHTML || '');
    };

    const insertLink = () => {
        const url = window.prompt('Enter URL (https://...):', 'https://');
        if (url && url !== 'https://') {
            exec('createLink', url);
        }
    };

    const btnStyle = {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 28,
        height: 28,
        border: '1px solid transparent',
        background: 'transparent',
        color: '#3C434A',
        borderRadius: 3,
        cursor: 'pointer',
        padding: '0 4px',
    };

    return (
        <div style={{ border: '1px solid #C3C4C7', borderRadius: 3, background: '#FFFFFF', overflow: 'hidden' }}>
            {/* Top WordPress Visual / Code Tab Switcher */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F6F7F7', borderBottom: '1px solid #DCDBE0', padding: '4px 8px 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingBottom: 4 }}>
                    {onInsertMedia && (
                        <button type="button" className="adm-btn adm-btn-secondary" style={{ padding: '3px 8px', fontSize: 11.5 }} onClick={onInsertMedia}>
                            <ImageIcon size={12} /> Add Media
                        </button>
                    )}
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                    {['visual', 'code'].map((t) => (
                        <button
                            key={t}
                            type="button"
                            onClick={() => setMode(t)}
                            style={{
                                padding: '5px 12px',
                                fontSize: 12,
                                fontWeight: mode === t ? 600 : 400,
                                border: '1px solid #C3C4C7',
                                borderBottom: mode === t ? '1px solid #FFFFFF' : '1px solid #C3C4C7',
                                background: mode === t ? '#FFFFFF' : '#EBEBEC',
                                color: mode === t ? '#1D2327' : '#50575E',
                                cursor: 'pointer',
                                marginBottom: -1,
                                textTransform: 'capitalize',
                            }}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            {/* Word-like Formatting Toolbar (Visual mode) */}
            {mode === 'visual' && (
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, padding: '6px 8px', borderBottom: '1px solid #DCDBE0', background: '#FAFAFA' }}>
                    <select
                        className="adm-select"
                        style={{ width: 118, padding: '2px 6px', fontSize: 12, marginRight: 4 }}
                        defaultValue="P"
                        onChange={(e) => exec('formatBlock', e.target.value)}
                        title="Paragraph / Heading"
                    >
                        <option value="P">Paragraph</option>
                        <option value="H2">Heading 2</option>
                        <option value="H3">Heading 3</option>
                        <option value="H4">Heading 4</option>
                    </select>

                    <button type="button" style={btnStyle} onClick={() => exec('bold')} title="Bold"><Bold size={14} /></button>
                    <button type="button" style={btnStyle} onClick={() => exec('italic')} title="Italic"><Italic size={14} /></button>
                    <button type="button" style={btnStyle} onClick={() => exec('underline')} title="Underline"><Underline size={14} /></button>
                    <button type="button" style={btnStyle} onClick={() => exec('strikeThrough')} title="Strikethrough"><Strikethrough size={14} /></button>

                    <span style={{ width: 1, height: 18, background: '#DCDBE0', margin: '0 4px' }} />

                    <button type="button" style={btnStyle} onClick={() => exec('insertUnorderedList')} title="Bullet list"><List size={14} /></button>
                    <button type="button" style={btnStyle} onClick={() => exec('insertOrderedList')} title="Numbered list"><ListOrdered size={14} /></button>
                    <button type="button" style={btnStyle} onClick={() => exec('formatBlock', 'BLOCKQUOTE')} title="Blockquote"><Quote size={14} /></button>

                    <span style={{ width: 1, height: 18, background: '#DCDBE0', margin: '0 4px' }} />

                    <button type="button" style={btnStyle} onClick={() => exec('justifyLeft')} title="Align left"><AlignLeft size={14} /></button>
                    <button type="button" style={btnStyle} onClick={() => exec('justifyCenter')} title="Align center"><AlignCenter size={14} /></button>
                    <button type="button" style={btnStyle} onClick={() => exec('justifyRight')} title="Align right"><AlignRight size={14} /></button>
                    <button type="button" style={btnStyle} onClick={() => exec('justifyFull')} title="Justify"><AlignJustify size={14} /></button>

                    <span style={{ width: 1, height: 18, background: '#DCDBE0', margin: '0 4px' }} />

                    <label style={{ ...btnStyle, position: 'relative' }} title="Text color">
                        <span style={{ fontWeight: 700, fontSize: 12, borderBottom: '2px solid #B01734', lineHeight: 1 }}>A</span>
                        <input
                            type="color"
                            style={{ position: 'absolute', opacity: 0, inset: 0, cursor: 'pointer' }}
                            onChange={(e) => exec('foreColor', e.target.value)}
                        />
                    </label>
                    <button type="button" style={btnStyle} onClick={insertLink} title="Insert link"><Link2 size={14} /></button>
                    <button type="button" style={btnStyle} onClick={() => exec('unlink')} title="Remove link"><Unlink size={14} /></button>
                    <button type="button" style={btnStyle} onClick={() => exec('removeFormat')} title="Clear formatting"><Eraser size={14} /></button>

                    <span style={{ width: 1, height: 18, background: '#DCDBE0', margin: '0 4px' }} />

                    <button type="button" style={btnStyle} onClick={() => exec('undo')} title="Undo"><Undo2 size={14} /></button>
                    <button type="button" style={btnStyle} onClick={() => exec('redo')} title="Redo"><Redo2 size={14} /></button>
                </div>
            )}

            {/* Editor Area: Visual WYSIWYG OR Raw HTML Code */}
            {mode === 'visual' ? (
                <div
                    ref={editorRef}
                    contentEditable
                    suppressContentEditableWarning
                    data-placeholder={placeholder}
                    onInput={(e) => onChange(e.currentTarget.innerHTML)}
                    style={{
                        minHeight,
                        padding: 14,
                        outline: 'none',
                        fontSize: 14,
                        lineHeight: 1.65,
                        color: '#1D2327',
                        overflowY: 'auto',
                    }}
                />
            ) : (
                <textarea
                    value={value || ''}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="<h2>Heading</h2><p>Write raw HTML here...</p>"
                    style={{
                        width: '100%',
                        minHeight,
                        padding: 14,
                        border: 0,
                        outline: 'none',
                        fontFamily: 'Consolas, Monaco, "Courier New", monospace',
                        fontSize: 13,
                        lineHeight: 1.6,
                        background: '#FFFFFF',
                        color: '#1D2327',
                        resize: 'vertical',
                    }}
                />
            )}
        </div>
    );
}
