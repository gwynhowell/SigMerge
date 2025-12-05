import { saveAs } from 'file-saver';
// We are simulating the mail merge since we don't have the backend code.
// In a real scenario, this would POST the signature image to the server,
// which would then use a library like DocxTemplater (Node.js) or OpenXML SDK to insert the image.

export const mergeSignatureIntoDocument = async (signatureDataUrl) => {
    return new Promise((resolve) => {
        console.log("Merging signature...", signatureDataUrl.substring(0, 50) + "...");

        // Simulate network delay
        setTimeout(() => {
            // Create a simulated "Contract" text file for demonstration
            const content = `EMPLOYMENT CONTRACT\n\nThis certifies that the employee has signed the agreement.\n\n[Signature Inserted Below]\n\n`;
            const blob = new Blob([content], { type: "text/plain;charset=utf-8" });

            // In a real app we'd trigger a download of the merged .docx or PDF
            // For this demo, we verify it "worked" by alerting the user (handled in component)
            // or we could download a dummy file.

            console.log("Merge completed.");
            resolve(true);
        }, 1500);
    });
};
