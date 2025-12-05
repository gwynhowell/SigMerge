import React, { useState, useRef, useEffect } from 'react';
import SignaturePad from 'signature_pad';
import { Type, PenTool, Upload, Download, FileText, Check, Eraser, File } from 'lucide-react';
import './SignatureCapture.css';
import { saveAs } from 'file-saver';
import { mergeSignatureIntoDocument } from '../utils/mockMailMerge';

const FONTS = [
    { name: 'Dancing Script', label: 'Dancing Script' },
    { name: 'Great Vibes', label: 'Great Vibes' },
    { name: 'Sacramento', label: 'Sacramento' },
];

const SignatureCapture = () => {
    const [activeTab, setActiveTab] = useState('type'); // type, draw, upload
    const [typedName, setTypedName] = useState('');
    const [selectedFont, setSelectedFont] = useState(FONTS[0].name);
    const [uploadedImage, setUploadedImage] = useState(null);
    const [templateFile, setTemplateFile] = useState(null);
    const [isMerging, setIsMerging] = useState(false);

    const canvasRef = useRef(null);
    const signaturePadRef = useRef(null);

    // Initialize Signature Pad when "draw" tab is active
    useEffect(() => {
        if (activeTab === 'draw' && canvasRef.current) {
            const canvas = canvasRef.current;
            // High DPI scaling
            const ratio = Math.max(window.devicePixelRatio || 1, 1);
            canvas.width = canvas.offsetWidth * ratio;
            canvas.height = canvas.offsetHeight * ratio;
            canvas.getContext('2d').scale(ratio, ratio);

            signaturePadRef.current = new SignaturePad(canvas, {
                backgroundColor: 'rgba(255, 255, 255, 0)', // transparent
                penColor: 'black',
            });

            // Handle window resize
            const resizeObserver = new ResizeObserver(() => {
                // simplified resize handling for demo
            });
            resizeObserver.observe(canvas.parentElement);

            return () => {
                if (signaturePadRef.current) {
                    signaturePadRef.current.off();
                    signaturePadRef.current = null;
                }
                resizeObserver.disconnect();
            };
        }
    }, [activeTab]);

    const clearCanvas = () => {
        if (signaturePadRef.current) {
            signaturePadRef.current.clear();
        }
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (evt) => {
                setUploadedImage(evt.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleTemplateUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setTemplateFile(file);
        }
    };

    const generateSignatureImage = () => {
        return new Promise((resolve) => {
            if (activeTab === 'draw') {
                if (signaturePadRef.current && !signaturePadRef.current.isEmpty()) {
                    resolve(signaturePadRef.current.toDataURL());
                } else {
                    resolve(null);
                }
            } else if (activeTab === 'type') {
                if (!typedName) { resolve(null); return; }
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                canvas.width = 600;
                canvas.height = 200;
                ctx.font = `60px "${selectedFont}"`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = 'black';
                ctx.fillText(typedName, canvas.width / 2, canvas.height / 2);
                resolve(canvas.toDataURL());
            } else if (activeTab === 'upload') {
                resolve(uploadedImage);
            }
        });

    };

    const handleExport = async () => {
        const dataUrl = await generateSignatureImage();
        if (dataUrl) {
            saveAs(dataUrl, 'signature.png');
        } else {
            alert('Please provide a signature first.');
        }
    };

    const handleMailMerge = async () => {
        setIsMerging(true);
        const dataUrl = await generateSignatureImage();
        if (dataUrl) {
            try {
                await mergeSignatureIntoDocument(dataUrl, templateFile);
                alert('Document signed and merged successfully!');
            } catch (error) {
                console.error(error);
                alert('Failed to merge document.');
            }
        } else {
            alert('Please provide a signature first.');
        }
        setIsMerging(false);
    };

    return (
        <div className="signature-card">
            <div className="tabs">
                <button
                    className={`tab-btn ${activeTab === 'type' ? 'active' : ''}`}
                    onClick={() => setActiveTab('type')}
                >
                    <Type size={18} /> Type
                </button>
                <button
                    className={`tab-btn ${activeTab === 'draw' ? 'active' : ''}`}
                    onClick={() => setActiveTab('draw')}
                >
                    <PenTool size={18} /> Draw
                </button>
                <button
                    className={`tab-btn ${activeTab === 'upload' ? 'active' : ''}`}
                    onClick={() => setActiveTab('upload')}
                >
                    <Upload size={18} /> Upload
                </button>
            </div>

            <div className="tab-content">
                {activeTab === 'type' && (
                    <div className="type-mode">
                        <input
                            type="text"
                            placeholder="Type your name here..."
                            value={typedName}
                            onChange={(e) => setTypedName(e.target.value)}
                            autoFocus
                        />
                        <div className="font-selector" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '1rem' }}>
                            {FONTS.map(font => (
                                <button
                                    key={font.name}
                                    onClick={() => setSelectedFont(font.name)}
                                    style={{
                                        fontFamily: font.name,
                                        fontSize: '1.2rem',
                                        padding: '0.5rem 1rem',
                                        border: selectedFont === font.name ? '2px solid var(--primary)' : '1px solid var(--border)',
                                        borderRadius: '8px',
                                        background: selectedFont === font.name ? '#eef2ff' : 'white',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Abc
                                </button>
                            ))}
                        </div>
                        <div className="font-preview" style={{ fontFamily: selectedFont }}>
                            {typedName || 'Your Signature'}
                        </div>
                    </div>
                )}

                {activeTab === 'draw' && (
                    <div className="draw-mode">
                        <div className="canvas-container" style={{ height: '300px' }}>
                            <canvas ref={canvasRef} style={{ width: '100%', height: '100%', touchAction: 'none' }} />
                            <button
                                onClick={clearCanvas}
                                style={{
                                    position: 'absolute',
                                    top: '10px',
                                    right: '10px',
                                    background: 'white',
                                    border: '1px solid var(--border)',
                                    borderRadius: '50%',
                                    padding: '8px',
                                    cursor: 'pointer',
                                    boxShadow: 'var(--shadow-sm)'
                                }}
                                title="Clear"
                            >
                                <Eraser size={16} color="var(--text-muted)" />
                            </button>
                        </div>
                        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '1rem' }}>
                            Sign above using your mouse or touch screen.
                        </p>
                    </div>
                )}

                {activeTab === 'upload' && (
                    <div className="upload-mode" style={{ textAlign: 'center' }}>
                        <div style={{
                            border: '2px dashed var(--border)',
                            borderRadius: '12px',
                            padding: '3rem',
                            marginBottom: '1rem',
                            background: '#f8fafc'
                        }}>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileUpload}
                                style={{ display: 'none' }}
                                id="sig-upload"
                            />
                            <label htmlFor="sig-upload" className="btn btn-secondary" style={{ display: 'inline-flex', margin: '0 auto' }}>
                                <Upload size={18} /> Choose Image
                            </label>
                            {uploadedImage && (
                                <div style={{ marginTop: '2rem' }}>
                                    <img src={uploadedImage} alt="Uploaded" style={{ maxWidth: '100%', maxHeight: '150px' }} />
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>



            <div className="template-upload" style={{
                margin: '2rem 0',
                padding: '1.5rem',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                background: '#fafafa'
            }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FileText size={18} /> Document Template
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    Upload a Word document (.docx) with <code>{'\{%signature\}'}</code> where you want the signature to appear.
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <input
                        type="file"
                        accept=".docx"
                        onChange={handleTemplateUpload}
                        id="template-upload"
                        style={{ display: 'none' }}
                    />
                    <label htmlFor="template-upload" className="btn btn-secondary" style={{ cursor: 'pointer' }}>
                        <Upload size={16} /> {templateFile ? 'Change Template' : 'Upload .docx'}
                    </label>
                    {templateFile && (
                        <span style={{ fontSize: '0.9rem', color: 'var(--success)' }}>
                            <Check size={14} style={{ display: 'inline', marginRight: '4px' }} />
                            {templateFile.name}
                        </span>
                    )}
                </div>
            </div>

            <div className="controls">
                <button className="btn btn-secondary" onClick={handleExport}>
                    <Download size={18} /> Export PNG
                </button>
                <button className="btn btn-primary" onClick={handleMailMerge} disabled={isMerging}>
                    {isMerging ? <Check size={18} /> : <FileText size={18} />}
                    {isMerging ? 'Merging...' : 'Sign & Merge Document'}
                </button>
            </div>
        </div >
    );
};

export default SignatureCapture;
