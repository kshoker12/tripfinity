// DocumentLightbox.tsx
import React from 'react';
import type { VaultDocument } from '~/types/documentTypes';

interface DocumentLightboxProps {
    document: VaultDocument;
    onClose: () => void;
}

export default function DocumentLightbox({ document, onClose }: DocumentLightboxProps) {
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80"
            onClick={onClose}
        >
            <div className="relative w-full max-w-4xl h-[90vh] bg-white rounded-lg overflow-hidden">
                {/* Header */}
                <div className="absolute top-0 left-0 right-0 flex justify-between items-center p-4 bg-gray-800 text-white">
                    <h3 className="text-lg font-medium truncate">
                        {document.name}
                    </h3>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onClose();
                        }}
                        className="text-white hover:text-gray-300 transition-colors"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>

                {/* Content */}
                <div className="mt-16 h-[calc(90vh-4rem)] p-4">
                    {document.type.startsWith('image/') ? (
                        <img
                            src={document.url}
                            alt={document.name}
                            className="w-full h-full object-contain"
                            onClick={(e) => e.stopPropagation()}
                        />
                    ) : document.type === 'application/pdf' ? (
                        <iframe
                            src={document.url}
                            title={document.name}
                            className="w-full h-full"
                            onClick={(e) => e.stopPropagation()}
                        />
                    ) : (
                        <div className="flex items-center justify-center h-full">
                            <p className="text-gray-500">Preview not available</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}