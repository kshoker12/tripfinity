import React, { useState, useRef } from 'react';
import ReactDOM from 'react-dom';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import {
  selectAllImages,
  selectGalleryLoading,
  selectGalleryError,
} from '~/store/selectors/gallerySelectors';
import {
  addImage,
  removeImage,
  setLoading,
  setError,
} from '~/store/slices/gallerySlice';
import { setModalState } from '~/store/slices/appSlice';
import { ModalState } from '~/types/appTypes';

export default function GalleryModal() {
  const dispatch = useAppDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const images = useAppSelector(selectAllImages);
  const isLoading = useAppSelector(selectGalleryLoading);
  const error = useAppSelector(selectGalleryError);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isSelecting, setIsSelecting] = useState(false);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleUploadClick = () => fileInputRef.current?.click();
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    dispatch(setLoading(true));
    dispatch(setError(null));
    try {
      for (const file of Array.from(files)) {
        await new Promise((r) => setTimeout(r, 500));
        const fileURL = URL.createObjectURL(file);
        dispatch(
          addImage({
            id: crypto.randomUUID(),
            url: fileURL,
            title: file.name,
          })
        );
      }
    } catch {
      dispatch(setError('Failed to upload image(s).'));
    }
    dispatch(setLoading(false));
  };

  const handleSelectToggle = () => {
    setIsSelecting((s) => !s);
    if (isSelecting) setSelectedIds([]);
  };
  const toggleSelectImage = (id: string) => {
    if (!isSelecting) return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
    );
  };
  const handleBulkDelete = () => {
    selectedIds.forEach((id) => dispatch(removeImage(id)));
    setSelectedIds([]);
  };

  const openLightbox = (idx: number) => {
    setCurrentIndex(idx);
    setLightboxOpen(true);
  };
  const closeLightbox = () => setLightboxOpen(false);
  const showPrev = () =>
    setCurrentIndex((currentIndex - 1 + images.length) % images.length);
  const showNext = () =>
    setCurrentIndex((currentIndex + 1) % images.length);

  const handleClose = () => dispatch(setModalState(ModalState.IDLE));

  const modalUI = (
    <>
      <div
        className="fixed inset-0 flex items-center justify-center z-50"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.1)' }}
      >
        <div className="bg-white bg-opacity-80 backdrop-blur-sm rounded-xl shadow-xl w-4/5 max-w-2xl relative p-6">
          <button
            onClick={handleClose}
            className="absolute top-3 right-3 text-gray-600 hover:text-gray-900"
          >
            ✖
          </button>
          <h2 className="text-2xl font-semibold mb-4 text-center">
            My Trip Gallery
          </h2>
          <div className="flex justify-center gap-4 mb-4">
            <button
              onClick={handleSelectToggle}
              className={`px-4 py-2 rounded ${
                isSelecting
                  ? 'bg-gray-300 text-gray-800'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
            >
              {isSelecting ? 'Cancel Select' : 'Select'}
            </button>
            <button
              onClick={handleUploadClick}
              disabled={isLoading}
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50"
            >
              Upload
            </button>
            {isSelecting && selectedIds.length > 0 && (
              <button
                onClick={handleBulkDelete}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
              >
                Delete Selected ({selectedIds.length})
              </button>
            )}
          </div>
          <input
            type="file"
            accept="image/*"
            multiple
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
          />
          {error && (
            <div className="bg-red-100 text-red-700 px-3 py-2 rounded mb-4 text-center">
              {error}
            </div>
          )}
          {isLoading && images.length === 0 ? (
            <div className="text-center text-gray-500">Loading images…</div>
          ) : images.length === 0 ? (
            <div className="text-center text-gray-500">No images yet.</div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
              {images.map((img, idx) => {
                const isSelected = selectedIds.includes(img.id);
                return (
                  <div
                    key={img.id}
                    onClick={() =>
                      isSelecting ? toggleSelectImage(img.id) : openLightbox(idx)
                    }
                    className={`relative group cursor-pointer ${
                      isSelected ? 'ring-4 ring-blue-500' : ''
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={img.title || 'Trip photo'}
                      className="w-full h-32 object-cover rounded-lg transition-transform duration-200 transform hover:scale-105"
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        dispatch(removeImage(img.id));
                        if (isSelected) {
                          setSelectedIds((prev) =>
                            prev.filter((pid) => pid !== img.id)
                          );
                        }
                      }}
                      className="absolute top-2 right-2 bg-white bg-opacity-75 rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                    >
                      ❌
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {lightboxOpen && images.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black bg-opacity-80 flex items-center justify-center"
          onClick={closeLightbox}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              closeLightbox();
            }}
            className="absolute top-4 right-4 text-white text-3xl"
          >
            ✖
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              showPrev();
            }}
            className="absolute left-4 text-white text-4xl"
          >
            ‹
          </button>
          <div className="max-w-full max-h-full px-4">
            <img
              src={images[currentIndex].url}
              alt={images[currentIndex].title || ''}
              className="max-h-[80vh] rounded-lg mx-auto"
            />
            {images[currentIndex].title && (
              <p className="text-white text-center mt-2">
                {images[currentIndex].title}
              </p>
            )}
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              showNext();
            }}
            className="absolute right-4 text-white text-4xl"
          >
            ›
          </button>
        </div>
      )}
    </>
  );

  return ReactDOM.createPortal(modalUI, document.body);
}