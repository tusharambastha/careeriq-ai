package com.careeriq.service;

import com.careeriq.exception.BadRequestException;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.cos.COSName;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDResources;
import org.apache.pdfbox.pdmodel.encryption.InvalidPasswordException;
import org.apache.pdfbox.pdmodel.graphics.PDXObject;
import org.apache.pdfbox.pdmodel.graphics.form.PDFormXObject;
import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;
import org.apache.pdfbox.pdmodel.interactive.annotation.PDAnnotation;
import org.apache.pdfbox.pdmodel.interactive.form.PDAcroForm;
import org.apache.pdfbox.pdmodel.interactive.form.PDField;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

@Slf4j
@Service
public class PdfTextExtractorService {

    public static final long MAX_FILE_SIZE_BYTES = 5L * 1024L * 1024L; // 5 MB
    private static final int HEADER_SCAN_LIMIT = 1024;
    private static final Pattern READABLE_CHAR_PATTERN = Pattern.compile("[\\p{L}\\p{N}]");
    private static final Pattern INVISIBLE_CONTROL_CHARS = Pattern.compile(
            "[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F\\u200B-\\u200F\\u202A-\\u202E\\uFEFF\\uFFFD]"
    );

    public String extractText(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please upload a PDF resume file.");
        }

        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new BadRequestException("File size exceeds the 5 MB limit.");
        }

        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename().trim() : "";
        if (!originalName.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new BadRequestException("Only PDF files (.pdf) are supported.");
        }

        byte[] rawBytes;
        try {
            rawBytes = file.getBytes();
        } catch (IOException ex) {
            throw new BadRequestException("Unable to read the uploaded PDF file.");
        }

        int headerOffset = findPdfHeaderOffset(rawBytes);
        if (headerOffset < 0) {
            throw new BadRequestException("Invalid PDF file format. Please upload a valid PDF document.");
        }

        byte[] pdfBytes = headerOffset == 0
                ? rawBytes
                : Arrays.copyOfRange(rawBytes, headerOffset, rawBytes.length);

        try (PDDocument document = Loader.loadPDF(pdfBytes)) {
            if (document.getNumberOfPages() == 0) {
                throw new BadRequestException(
                        "No readable text was found in this PDF. The PDF contains no pages — please upload a text-based PDF."
                );
            }

            String extracted = extractWithStrategies(document);
            String cleaned = normalizeExtractedText(extracted);

            if (!containsReadableText(cleaned)) {
                throw diagnoseEmptyExtraction(document, extracted);
            }

            return cleaned;
        } catch (BadRequestException ex) {
            throw ex;
        } catch (InvalidPasswordException ex) {
            throw new BadRequestException(
                    "This PDF is password-protected or encrypted. Please remove the password and upload an unlocked PDF."
            );
        } catch (IOException ex) {
            throw new BadRequestException(
                    "Unable to parse PDF content. The file appears to be corrupted or uses an unsupported PDF format."
            );
        } catch (RuntimeException ex) {
            log.warn("Unexpected runtime error parsing PDF '{}': {}", originalName, ex.getMessage());
            throw new BadRequestException(
                    "Unable to parse PDF content. Please ensure the PDF is not corrupted or malformed."
            );
        }
    }

    private String extractWithStrategies(PDDocument document) throws IOException {
        // 1. Visual reading order page-by-page (handles multi-page & multi-column Word/Google Docs layouts cleanly)
        String sortedText = extractPageByPage(document, true);
        if (containsReadableText(normalizeExtractedText(sortedText))) {
            String formAndAnnotations = extractFormAndAnnotationText(document);
            return appendSupplementalText(sortedText, formAndAnnotations);
        }

        // 2. Fallback to raw content-stream order if sorted coordinate pass yields no readable text
        String rawStreamText = extractPageByPage(document, false);
        if (containsReadableText(normalizeExtractedText(rawStreamText))) {
            String formAndAnnotations = extractFormAndAnnotationText(document);
            return appendSupplementalText(rawStreamText, formAndAnnotations);
        }

        // 3. Fallback to interactive AcroForm fields / annotations (common in fillable resume templates)
        String formText = extractFormAndAnnotationText(document);
        if (containsReadableText(normalizeExtractedText(formText))) {
            return formText;
        }

        return sortedText != null && !sortedText.isBlank() ? sortedText : rawStreamText;
    }

    private String extractPageByPage(PDDocument document, boolean sortByPosition) throws IOException {
        int pageCount = document.getNumberOfPages();
        PDFTextStripper stripper = new PDFTextStripper();
        stripper.setSortByPosition(sortByPosition);
        stripper.setAddMoreFormatting(false);

        StringBuilder combined = new StringBuilder();
        IOException lastPageException = null;

        for (int page = 1; page <= pageCount; page++) {
            try {
                stripper.setStartPage(page);
                stripper.setEndPage(page);
                String pageText = stripper.getText(document);
                if (pageText != null && !pageText.isBlank()) {
                    if (combined.length() > 0) {
                        combined.append('\n');
                    }
                    combined.append(pageText);
                }
            } catch (IOException ex) {
                lastPageException = ex;
                log.debug("Failed stripping page {} (sortByPosition={}): {}", page, sortByPosition, ex.getMessage());
            }
        }

        if (combined.length() == 0 && lastPageException != null) {
            throw lastPageException;
        }
        return combined.toString();
    }

    private String extractFormAndAnnotationText(PDDocument document) {
        List<String> snippets = new ArrayList<>();

        try {
            PDAcroForm acroForm = document.getDocumentCatalog().getAcroForm();
            if (acroForm != null) {
                for (PDField field : acroForm.getFieldTree()) {
                    String val = field.getValueAsString();
                    if (val != null && !val.isBlank()) {
                        snippets.add(val.trim());
                    }
                }
            }
        } catch (RuntimeException ex) {
            log.debug("Ignoring AcroForm read error: {}", ex.getMessage());
        }

        for (PDPage page : document.getPages()) {
            try {
                for (PDAnnotation annotation : page.getAnnotations()) {
                    String contents = annotation.getContents();
                    if (contents != null && !contents.isBlank()) {
                        snippets.add(contents.trim());
                    }
                }
            } catch (IOException | RuntimeException ex) {
                log.debug("Ignoring annotation read error: {}", ex.getMessage());
            }
        }

        if (snippets.isEmpty()) {
            return "";
        }
        return String.join("\n", snippets);
    }

    private String appendSupplementalText(String primary, String supplemental) {
        if (supplemental == null || supplemental.isBlank()) {
            return primary;
        }
        String normPrimary = normalizeExtractedText(primary);
        List<String> extraLines = new ArrayList<>();
        for (String line : supplemental.split("\\R")) {
            String trimmed = line.trim();
            if (!trimmed.isEmpty() && !normPrimary.contains(trimmed)) {
                extraLines.add(trimmed);
            }
        }
        if (extraLines.isEmpty()) {
            return primary;
        }
        return primary + "\n" + String.join("\n", extraLines);
    }

    private BadRequestException diagnoseEmptyExtraction(PDDocument document, String rawExtracted) {
        boolean hasImages = containsRasterImages(document);
        boolean hasFonts = containsFonts(document);

        if (hasImages) {
            return new BadRequestException(
                    "No readable text was found in this PDF. It appears to be scanned or image-based and requires OCR before analysis — please upload a searchable text-based PDF."
            );
        }

        if (hasFonts && rawExtracted != null && !rawExtracted.isBlank()) {
            return new BadRequestException(
                    "No readable text could be decoded from this PDF's embedded font encoding. Please re-export it as a standard text-based PDF (e.g., from Microsoft Word or Google Docs) or apply OCR."
            );
        }

        return new BadRequestException(
                "No readable text was found in this PDF. It appears to be scanned or image-based and requires OCR before analysis — please upload a text-based PDF."
        );
    }

    private boolean containsRasterImages(PDDocument document) {
        Set<PDResources> visited = new LinkedHashSet<>();
        for (PDPage page : document.getPages()) {
            if (hasImageInResources(page.getResources(), visited, 0)) {
                return true;
            }
        }
        return false;
    }

    private boolean hasImageInResources(PDResources resources, Set<PDResources> visited, int depth) {
        if (resources == null || depth > 5 || !visited.add(resources)) {
            return false;
        }
        for (COSName name : resources.getXObjectNames()) {
            try {
                PDXObject xObject = resources.getXObject(name);
                if (xObject instanceof PDImageXObject) {
                    return true;
                }
                if (xObject instanceof PDFormXObject form && hasImageInResources(form.getResources(), visited, depth + 1)) {
                    return true;
                }
            } catch (IOException | RuntimeException ex) {
                log.debug("Ignoring XObject inspection error: {}", ex.getMessage());
            }
        }
        return false;
    }

    private boolean containsFonts(PDDocument document) {
        for (PDPage page : document.getPages()) {
            PDResources resources = page.getResources();
            if (resources != null && resources.getFontNames().iterator().hasNext()) {
                return true;
            }
        }
        return false;
    }

    private String normalizeExtractedText(String raw) {
        if (raw == null || raw.isEmpty()) {
            return "";
        }
        String normalized = Normalizer.normalize(raw, Normalizer.Form.NFKC);
        normalized = normalized.replace('\u00A0', ' ');
        normalized = INVISIBLE_CONTROL_CHARS.matcher(normalized).replaceAll("");
        normalized = normalized.replace("\r\n", "\n").replace('\r', '\n');
        normalized = normalized.replaceAll("[ \\t]+\\n", "\n");
        normalized = normalized.replaceAll("\\n{3,}", "\n\n");
        return normalized.trim();
    }

    private boolean containsReadableText(String text) {
        return text != null && !text.isBlank() && READABLE_CHAR_PATTERN.matcher(text).find();
    }

    private int findPdfHeaderOffset(byte[] bytes) {
        if (bytes == null || bytes.length < 5) {
            return -1;
        }
        int limit = Math.min(bytes.length - 5, HEADER_SCAN_LIMIT);
        for (int i = 0; i <= limit; i++) {
            if (bytes[i] == '%'
                    && bytes[i + 1] == 'P'
                    && bytes[i + 2] == 'D'
                    && bytes[i + 3] == 'F'
                    && bytes[i + 4] == '-') {
                return i;
            }
        }
        return -1;
    }
}
