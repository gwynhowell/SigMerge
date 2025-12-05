import { saveAs } from 'file-saver';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import ImageModule from 'docxtemplater-image-module-free';

export const mergeSignatureIntoDocument = async (signatureDataUrl, templateFile) => {
    return new Promise((resolve, reject) => {
        console.log("Merging signature...", signatureDataUrl.substring(0, 50) + "...");

        if (!templateFile) {
            // Fallback to simulation if no template is provided
            console.warn("No template file provided, running simulation.");
            setTimeout(() => {
                const content = `EMPLOYMENT CONTRACT\n\nThis certifies that the employee has signed the agreement.\n\n[Signature Inserted Below]\n\n`;
                const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
                // We won't download the dummy file to avoid confusion, just resolve.
                console.log("Simulation complete.");
                resolve(true);
            }, 1000);
            return;
        }

        const reader = new FileReader();
        reader.onload = function (evt) {
            const content = evt.target.result;

            try {
                const zip = new PizZip(content);

                const imageOptions = {
                    centered: false,
                    getImage: function (tagValue, tagName) {
                        // tagValue is the value of the tag in the data object
                        // In our case, we will pass the actual data URL in the data object
                        // So tagValue will be the data URL.
                        const base64Regex = /^data:image\/(png|jpg|svg|svg\+xml);base64,/;
                        const base64Data = tagValue.replace(base64Regex, "");

                        // Return a binary string/buffer
                        if (typeof window !== "undefined") {
                            const binaryString = window.atob(base64Data);
                            const len = binaryString.length;
                            const bytes = new Uint8Array(len);
                            for (let i = 0; i < len; i++) {
                                bytes[i] = binaryString.charCodeAt(i);
                            }
                            return bytes.buffer;
                        }
                        return null;
                    },
                    getSize: function (img, tagValue, tagName) {
                        // Return [width, height]
                        return [150, 50]; // Fixed size for now, or calculate aspect ratio
                    }
                };

                const imageModule = new ImageModule(imageOptions);

                const doc = new Docxtemplater(zip, {
                    modules: [imageModule],
                    paragraphLoop: true,
                    linebreaks: true,
                });

                // Render the document
                doc.render({
                    signature: signatureDataUrl // This maps {%signature} to the data URL
                });

                const out = doc.getZip().generate({
                    type: "blob",
                    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                });

                saveAs(out, "Signed_Document.docx");
                resolve(true);

            } catch (error) {
                console.error("Error generating document:", error);

                if (error.properties && error.properties.errors instanceof Array) {
                    const errorMessages = error.properties.errors.map(function (error) {
                        return error.properties.explanation;
                    }).join("\n");
                    console.log("Docxtemplater errors:", errorMessages);
                }

                reject(error);
            }
        };

        reader.onerror = function (evt) {
            console.error("Error reading template file");
            reject(new Error("Error reading template file"));
        };

        reader.readAsBinaryString(templateFile);
    });
};
