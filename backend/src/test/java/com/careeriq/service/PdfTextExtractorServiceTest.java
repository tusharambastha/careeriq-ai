package com.careeriq.service;

import com.careeriq.exception.BadRequestException;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.encryption.AccessPermission;
import org.apache.pdfbox.pdmodel.encryption.StandardProtectionPolicy;
import org.apache.pdfbox.pdmodel.font.PDType0Font;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.pdfbox.pdmodel.graphics.form.PDFormXObject;
import org.apache.pdfbox.pdmodel.graphics.image.LosslessFactory;
import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;
import org.apache.pdfbox.pdmodel.interactive.form.PDAcroForm;
import org.apache.pdfbox.pdmodel.interactive.form.PDTextField;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PdfTextExtractorServiceTest {

    private final PdfTextExtractorService extractor = new PdfTextExtractorService();

    private byte[] createSinglePagePdfBytes(String text) throws Exception {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);
            if (text != null && !text.isBlank()) {
                try (PDPageContentStream stream = new PDPageContentStream(doc, page)) {
                    stream.beginText();
                    stream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                    stream.newLineAtOffset(50, 700);
                    stream.showText(text);
                    stream.endText();
                }
            }
            doc.save(out);
            return out.toByteArray();
        }
    }

    @Test
    void extractsTextFromWordStyleMultiLinePdf() throws Exception {
        byte[] pdfBytes;
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);
            try (PDPageContentStream stream = new PDPageContentStream(doc, page)) {
                stream.beginText();
                stream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD), 14);
                stream.setLeading(16f);
                stream.newLineAtOffset(50, 740);
                stream.showText("Tushar Ambastha - Java Spring Boot Developer");
                stream.newLine();
                stream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 11);
                stream.showText("Experience: Built PostgreSQL REST APIs and React dashboards.");
                stream.endText();
            }
            doc.save(out);
            pdfBytes = out.toByteArray();
        }

        MockMultipartFile file = new MockMultipartFile("file", "word-resume.pdf", "application/pdf", pdfBytes);
        String extracted = extractor.extractText(file);

        assertThat(extracted).contains("Tushar Ambastha");
        assertThat(extracted).contains("Spring Boot");
        assertThat(extracted).contains("PostgreSQL REST APIs");
    }

    @Test
    void extractsTextFromMultiPagePdf() throws Exception {
        byte[] pdfBytes;
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page1 = new PDPage();
            PDPage page2 = new PDPage();
            doc.addPage(page1);
            doc.addPage(page2);

            try (PDPageContentStream s1 = new PDPageContentStream(doc, page1)) {
                s1.beginText();
                s1.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                s1.newLineAtOffset(50, 720);
                s1.showText("Page One Summary: Backend Engineer");
                s1.endText();
            }
            try (PDPageContentStream s2 = new PDPageContentStream(doc, page2)) {
                s2.beginText();
                s2.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                s2.newLineAtOffset(50, 720);
                s2.showText("Page Two Projects: CareerIQ Platform");
                s2.endText();
            }

            doc.save(out);
            pdfBytes = out.toByteArray();
        }

        MockMultipartFile file = new MockMultipartFile("file", "multipage-resume.pdf", "application/pdf", pdfBytes);
        String extracted = extractor.extractText(file);

        assertThat(extracted).contains("Page One Summary: Backend Engineer");
        assertThat(extracted).contains("Page Two Projects: CareerIQ Platform");
    }

    @Test
    void extractsTextFromFormXObjectAndNormalizesLigatures() throws Exception {
        byte[] pdfBytes;
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);

            try (PDPageContentStream pageStream = new PDPageContentStream(doc, page)) {
                PDFormXObject xobj = new PDFormXObject(doc);
                xobj.setBBox(new PDRectangle(500, 200));
                xobj.setResources(new org.apache.pdfbox.pdmodel.PDResources());
                xobj.getResources().put(
                        org.apache.pdfbox.cos.COSName.getPDFName("F1"),
                        new PDType1Font(Standard14Fonts.FontName.HELVETICA)
                );
                try (java.io.OutputStream xout = xobj.getStream().createOutputStream()) {
                    String content = "BT /F1 12 Tf 20 120 Td (Workflow \\225 Engineer - Embedded XObject) Tj ET";
                    xout.write(content.getBytes(StandardCharsets.ISO_8859_1));
                }
                pageStream.drawForm(xobj);
            }
            doc.save(out);
            pdfBytes = out.toByteArray();
        }

        MockMultipartFile file = new MockMultipartFile("file", "gdocs-xobject.pdf", "application/pdf", pdfBytes);
        String extracted = extractor.extractText(file);

        assertThat(extracted).contains("Embedded XObject");
        assertThat(extracted).contains("Engineer");
    }

    @Test
    void extractsTextFromEmbeddedTrueTypeFontWhenSystemFontAvailable() throws Exception {
        File winArial = new File("C:\\Windows\\Fonts\\arial.ttf");
        if (!winArial.exists()) {
            return;
        }

        byte[] pdfBytes;
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);
            PDType0Font embeddedFont = PDType0Font.load(doc, winArial);

            try (PDPageContentStream stream = new PDPageContentStream(doc, page)) {
                stream.beginText();
                stream.setFont(embeddedFont, 12);
                stream.newLineAtOffset(50, 700);
                // Include compatibility ligature 'ﬁ' (U+FB01) to verify NFKC normalization -> "Profile"
                stream.showText("Pro\uFB01le: Embedded TrueType Identity-H Resume");
                stream.endText();
            }
            doc.save(out);
            pdfBytes = out.toByteArray();
        }

        MockMultipartFile file = new MockMultipartFile("file", "embedded-ttf.pdf", "application/pdf", pdfBytes);
        String extracted = extractor.extractText(file);

        assertThat(extracted).contains("Profile: Embedded TrueType Identity-H Resume");
    }

    @Test
    void extractsTextFromAcroFormFillableResumeFields() throws Exception {
        byte[] pdfBytes;
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);

            PDAcroForm acroForm = new PDAcroForm(doc);
            org.apache.pdfbox.pdmodel.PDResources defaultResources = new org.apache.pdfbox.pdmodel.PDResources();
            defaultResources.put(
                    org.apache.pdfbox.cos.COSName.getPDFName("Helv"),
                    new PDType1Font(Standard14Fonts.FontName.HELVETICA)
            );
            acroForm.setDefaultResources(defaultResources);
            doc.getDocumentCatalog().setAcroForm(acroForm);

            PDTextField nameField = new PDTextField(acroForm);
            nameField.setPartialName("candidateName");
            nameField.setDefaultAppearance("/Helv 12 Tf 0 g");
            nameField.setValue("Ananya Sharma - Data Engineer");
            acroForm.getFields().add(nameField);

            doc.save(out);
            pdfBytes = out.toByteArray();
        }

        MockMultipartFile file = new MockMultipartFile("file", "fillable-resume.pdf", "application/pdf", pdfBytes);
        String extracted = extractor.extractText(file);

        assertThat(extracted).contains("Ananya Sharma - Data Engineer");
    }

    @Test
    void extractsTextWhenPdfHeaderFollowsLeadingBomOrWhitespace() throws Exception {
        byte[] rawPdf = createSinglePagePdfBytes("Leading BOM Tolerant PDF");
        byte[] prefix = "\uFEFF  \n".getBytes(StandardCharsets.UTF_8);
        byte[] withPrefix = new byte[prefix.length + rawPdf.length];
        System.arraycopy(prefix, 0, withPrefix, 0, prefix.length);
        System.arraycopy(rawPdf, 0, withPrefix, prefix.length, rawPdf.length);

        MockMultipartFile file = new MockMultipartFile("file", "bom-resume.pdf", "application/pdf", withPrefix);
        String extracted = extractor.extractText(file);

        assertThat(extracted).contains("Leading BOM Tolerant PDF");
    }

    @Test
    void extractsOwnerRestrictedPdfWithEmptyUserPassword() throws Exception {
        byte[] pdfBytes;
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);
            try (PDPageContentStream stream = new PDPageContentStream(doc, page)) {
                stream.beginText();
                stream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                stream.newLineAtOffset(50, 700);
                stream.showText("Owner Restricted Resume Content");
                stream.endText();
            }

            AccessPermission ap = new AccessPermission();
            ap.setCanModify(false);
            StandardProtectionPolicy policy = new StandardProtectionPolicy("owner-secret", "", ap);
            policy.setEncryptionKeyLength(128);
            doc.protect(policy);
            doc.save(out);
            pdfBytes = out.toByteArray();
        }

        MockMultipartFile file = new MockMultipartFile("file", "owner-protected.pdf", "application/pdf", pdfBytes);
        String extracted = extractor.extractText(file);

        assertThat(extracted).contains("Owner Restricted Resume Content");
    }

    @Test
    void rejectsUserPasswordEncryptedPdfWithClearMessage() throws Exception {
        byte[] pdfBytes;
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);
            try (PDPageContentStream stream = new PDPageContentStream(doc, page)) {
                stream.beginText();
                stream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                stream.newLineAtOffset(50, 700);
                stream.showText("Secret Resume Content");
                stream.endText();
            }

            StandardProtectionPolicy policy = new StandardProtectionPolicy("owner-secret", "user-secret", new AccessPermission());
            policy.setEncryptionKeyLength(128);
            doc.protect(policy);
            doc.save(out);
            pdfBytes = out.toByteArray();
        }

        MockMultipartFile file = new MockMultipartFile("file", "encrypted.pdf", "application/pdf", pdfBytes);

        assertThatThrownBy(() -> extractor.extractText(file))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("password-protected or encrypted");
    }

    @Test
    void rejectsScannedImageBasedPdfWithOcrMessage() throws Exception {
        byte[] pdfBytes;
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);

            BufferedImage img = new BufferedImage(200, 100, BufferedImage.TYPE_INT_RGB);
            Graphics2D g = img.createGraphics();
            g.setColor(Color.WHITE);
            g.fillRect(0, 0, 200, 100);
            g.setColor(Color.BLACK);
            g.drawString("Image Text Only", 20, 50);
            g.dispose();

            PDImageXObject pdImage = LosslessFactory.createFromImage(doc, img);
            try (PDPageContentStream stream = new PDPageContentStream(doc, page)) {
                stream.drawImage(pdImage, 50, 500, 200, 100);
            }
            doc.save(out);
            pdfBytes = out.toByteArray();
        }

        MockMultipartFile file = new MockMultipartFile("file", "scanned-image.pdf", "application/pdf", pdfBytes);

        assertThatThrownBy(() -> extractor.extractText(file))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("scanned or image-based")
                .hasMessageContaining("OCR");
    }

    @Test
    void rejectsScannedOrBlankPdf() throws Exception {
        byte[] blankPdf = createSinglePagePdfBytes(null);
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "scanned.pdf",
                "application/pdf",
                blankPdf
        );

        assertThatThrownBy(() -> extractor.extractText(file))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("scanned or image-based")
                .hasMessageContaining("OCR");
    }

    @Test
    void rejectsCorruptedPdf() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "corrupt.pdf",
                "application/pdf",
                "%PDF-1.7\ncorrupted-xref-trailer-data".getBytes(StandardCharsets.UTF_8)
        );

        assertThatThrownBy(() -> extractor.extractText(file))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("corrupted");
    }

    @Test
    void rejectsEmptyPdfFile() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "empty.pdf",
                "application/pdf",
                new byte[0]
        );

        assertThatThrownBy(() -> extractor.extractText(file))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Please upload a PDF");
    }

    @Test
    void rejectsNonPdfExtension() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.docx",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                "dummy".getBytes(StandardCharsets.UTF_8)
        );

        assertThatThrownBy(() -> extractor.extractText(file))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Only PDF files");
    }

    @Test
    void rejectsSpoofedPdfWithoutPdfHeader() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "fake.pdf",
                "application/pdf",
                "not really a pdf".getBytes(StandardCharsets.UTF_8)
        );

        assertThatThrownBy(() -> extractor.extractText(file))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Invalid PDF file format");
    }

    @Test
    void rejectsOversizedPdf() {
        byte[] oversized = new byte[(int) PdfTextExtractorService.MAX_FILE_SIZE_BYTES + 10];
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "large.pdf",
                "application/pdf",
                oversized
        );

        assertThatThrownBy(() -> extractor.extractText(file))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("5 MB");
    }
}
