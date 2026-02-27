export async function extractTextFromPDFClient(file: File): Promise<string> {
    // Dynamic import to avoid SSR issues with DOMMatrix
    const pdfjs = await import('pdfjs-dist');

    // Use the local worker file we just copied to public/
    // This is the most reliable way in Next.js/Turbopack as it avoids external CDN issues
    // and version mismatches.
    pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

    try {
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjs.getDocument({
            data: arrayBuffer,
            stopAtErrors: false
        });

        const pdf = await loadingTask.promise;
        let fullText = '';

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = (textContent.items as any[])
                .map((item: any) => item.str)
                .join(' ');
            fullText += pageText + '\n';
        }

        return fullText.trim();
    } catch (error) {
        console.error('PDF extraction failed:', error);
        throw new Error('Failed to analyze PDF. Please check if the file is valid or try copying the text manually.');
    }
}
