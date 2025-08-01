import Compressor from 'compressorjs';

export interface CompressionOptions {
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
  mimeType?: string;
}

export interface CompressionResult {
  file: File;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
}

/**
 * Compresses an image file using CompressorJS
 * @param file - The image file to compress
 * @param options - Compression options
 * @returns Promise<CompressionResult> - Compressed file with metadata
 */
export function compressImage(
  file: File, 
  options: CompressionOptions = {}
): Promise<CompressionResult> {
  const {
    quality = 0.6,        // 60% quality for good balance
    maxWidth = 1920,      // Max width of 1920px
    maxHeight = 1080,     // Max height of 1080px
    mimeType = 'image/jpeg' // Convert to JPEG for better compression
  } = options;

  return new Promise((resolve, reject) => {
    new Compressor(file, {
      quality,
      maxWidth,
      maxHeight,
      mimeType,
      success: (compressedFile) => {
        const originalSize = file.size;
        const compressedSize = compressedFile.size;
        const compressionRatio = ((originalSize - compressedSize) / originalSize) * 100;

        resolve({
          file: compressedFile as File,
          originalSize,
          compressedSize,
          compressionRatio
        });
      },
      error: (error) => {
        console.error('Image compression failed:', error);
        reject(error);
      }
    });
  });
}

/**
 * Compresses multiple image files
 * @param files - Array of image files to compress
 * @param options - Compression options
 * @returns Promise<CompressionResult[]> - Array of compressed files with metadata
 */
export function compressImages(
  files: File[], 
  options: CompressionOptions = {}
): Promise<CompressionResult[]> {
  const compressionPromises = files.map(file => compressImage(file, options));
  return Promise.all(compressionPromises);
}

/**
 * Formats file size for display
 * @param bytes - File size in bytes
 * @returns Formatted size string
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Gets compression statistics for multiple files
 * @param results - Array of compression results
 * @returns Compression statistics
 */
export function getCompressionStats(results: CompressionResult[]) {
  const totalOriginalSize = results.reduce((sum, result) => sum + result.originalSize, 0);
  const totalCompressedSize = results.reduce((sum, result) => sum + result.compressedSize, 0);
  const averageCompressionRatio = results.reduce((sum, result) => sum + result.compressionRatio, 0) / results.length;
  const totalSpaceSaved = totalOriginalSize - totalCompressedSize;

  return {
    totalOriginalSize,
    totalCompressedSize,
    averageCompressionRatio,
    totalSpaceSaved,
    formattedOriginalSize: formatFileSize(totalOriginalSize),
    formattedCompressedSize: formatFileSize(totalCompressedSize),
    formattedSpaceSaved: formatFileSize(totalSpaceSaved)
  };
} 