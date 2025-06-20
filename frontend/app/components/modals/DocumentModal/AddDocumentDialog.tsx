// AddDocumentDialog.tsx
import React, { useState, useRef } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField } from '@mui/material';
import type {VaultDocument} from "~/types/documentTypes";
import {v4 as uuidv4} from 'uuid';

interface AddDocumentDialogProps {
    open: boolean;
    onClose: () => void;
    onSave: (document: VaultDocument) => void;
}

function AddDocumentDialog({ open, onClose, onSave }: AddDocumentDialogProps) {
    const [name, setName] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [aspectRatio, setAspectRatio] = useState<number | undefined>(undefined);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setName(selectedFile.name.split('.')[0]);

            if (selectedFile.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setPreview(reader.result as string);
                    // Calculate aspect ratio for images
                    const img = new Image();
                    img.onload = () => {
                        setAspectRatio(img.width / img.height);
                    };
                    img.src = reader.result as string;
                };
                reader.readAsDataURL(selectedFile);
            } else if (selectedFile.type === 'application/pdf') {
                setPreview('/pdf-icon.png');
                setAspectRatio(1); // Default aspect ratio for PDFs
            }
        }
    };

    const handleSave = () => {
        if (file && name.trim() && preview) {
            const newDocument: VaultDocument = {
                id: uuidv4(),
                name: name.trim(),
                type: file.type,
                url: preview, // Using the preview URL (data URL for images, icon path for PDFs)
                aspectRatio: aspectRatio
            };
            onSave(newDocument);
            handleClose();
        }
    };


    const handleClose = () => {
        setFile(null);
        setName('');
        setPreview(null);
        onClose();
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
            <DialogTitle>Add New Document</DialogTitle>
            <DialogContent>
                <div className="flex gap-6 mt-4">
                    {/* Left side - Preview */}
                    <div className="w-1/2 flex flex-col items-center">
                        <div className="w-full h-[400px] bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                            {preview ? (
                                <img
                                    src={preview}
                                    alt="Preview"
                                    className="max-w-full max-h-full object-contain"
                                />
                            ) : (
                                <div className="text-gray-400 text-center">
                                    <p>No file selected</p>
                                    <p className="text-sm">Supported formats: PNG, JPG, JPEG</p>
                                    {/**TODO support pdf, word and other common types*/}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right side - Upload controls */}
                    <div className="w-1/2 flex flex-col gap-4">
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileSelect}
                            accept=".png,.jpg,.jpeg"
                            className="hidden"
                        />
                        <Button
                            variant="contained"
                            onClick={() => fileInputRef.current?.click()}
                            fullWidth
                        >
                            Select File
                        </Button>
                        <TextField
                            label="Document Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            fullWidth
                            required
                        />
                        {file && (
                            <div className="text-sm text-gray-600">
                                File: {file.name}<br />
                                Size: {(file.size / 1024 / 1024).toFixed(2)} MB
                            </div>
                        )}
                    </div>
                </div>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose}>Cancel</Button>
                <Button
                    onClick={handleSave}
                    variant="contained"
                    disabled={!file || !name.trim()}
                >
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default AddDocumentDialog;