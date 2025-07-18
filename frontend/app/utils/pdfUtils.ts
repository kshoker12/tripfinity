// Browser check
const isClient = typeof window !== 'undefined' && typeof document !== 'undefined';

// Cache the PDF.js library
let pdfjsLib: any = null;

/**
 * Load PDF.js on demand
 */
async function loadPdfJs() {
  if (!isClient) {
    throw new Error('PDF.js can only be used in a browser environment');
  }

  if (pdfjsLib) return pdfjsLib;

  try {
    // Load library and set worker path
    const pdfjs = await import('pdfjs-dist');
    pdfjs.GlobalWorkerOptions.workerSrc = '/pdf-worker/pdf.worker.min.mjs';
    pdfjsLib = pdfjs;
    
    if (!pdfjsLib) {
      throw new Error('Failed to initialize PDF.js library');
    }
    
    return pdfjsLib;
  } catch (error) {
    console.error('Failed to load PDF.js library:', error);
    throw error;
  }
}

// PDF icon fallback
export const DEFAULT_PDF_ICON = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' width='64' height='64'%3E%3Cpath fill='%23e53935' d='M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 16H6c-.55 0-1-.45-1-1V6c0-.55.45-1 1-1h12c.55 0 1 .45 1 1v12c0 .55-.45 1-1 1z'/%3E%3Ctext x='12' y='16' font-family='Arial' font-size='6' text-anchor='middle' fill='white'%3EPDF%3C/text%3E%3C/svg%3E`;

/**
 * Generate a thumbnail from a PDF
 */
export async function generatePdfThumbnail(url: string, scale: number = 1.0): Promise<string> {
  // Check if we're on the client side
  if (!isClient) {
    return Promise.resolve(DEFAULT_PDF_ICON);
  }
  
  try {
    // Load PDF.js
    const pdfjs = await loadPdfJs();
    
    // Set a timeout for stuck renders
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('PDF thumbnail generation timed out')), 5000);
    });
    
    // Render the PDF
    const renderPromise = (async () => {
      // Load the PDF document
      const loadingTask = pdfjs.getDocument({
        url: url,
        cMapUrl: '/cmaps/',
        cMapPacked: true,
        enableXfa: false // Disable XFA for better compatibility
      });
      
      const pdf = await loadingTask.promise;
      
      // Get first page
      const page = await pdf.getPage(1);
      
      // Set up viewport
      const viewport = page.getViewport({ scale });
      
      // Create canvas
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      
      if (!context) {
        throw new Error('Could not create canvas context');
      }
      
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      
      // Render PDF to canvas
      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };
      
      await page.render(renderContext).promise;
      
      // Return as image data
      return canvas.toDataURL('image/jpeg', 0.8);
    })();
    
    // Use whichever finishes first
    return await Promise.race([renderPromise, timeoutPromise]);
  } catch (error) {
    console.error('PDF thumbnail error:', error);
    return DEFAULT_PDF_ICON;
  }
}
