package com.rag.ingestion.utils;

import com.rag.ingestion.model.Chunk;
import com.rag.ingestion.settings.exceptions.document.DocumentUnprocessableException;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.Test;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PdfChunkerTest {

    private final PdfChunker chunker = new PdfChunker();

    @Test
    void keepsThePageOfEachChunk() throws IOException {
        byte[] pdf = pdf(List.of("Remote work is limited to two days"), List.of("Laptops are provided"));

        assertThat(chunker.splitIntoOverlappingChunks(pdf)).containsExactly(
                new Chunk(1, null, "Remote work is limited to two days"),
                new Chunk(2, null, "Laptops are provided"));
    }

    @Test
    void startsANewChunkAtEachHeading() throws IOException {
        byte[] pdf = pdf(List.of("# Holidays", "You have 25 days a year", "# Equipment", "The company provides a laptop"));

        assertThat(chunker.splitIntoOverlappingChunks(pdf)).containsExactly(
                new Chunk(1, "Holidays", "Holidays You have 25 days a year"),
                new Chunk(1, "Equipment", "Equipment The company provides a laptop"));
    }

    @Test
    void keepsTheSectionOnTheNextPage() throws IOException {
        byte[] pdf = pdf(List.of("# Holidays", "You have 25 days a year"), List.of("Ask your manager first"));

        assertThat(chunker.splitIntoOverlappingChunks(pdf)).containsExactly(
                new Chunk(1, "Holidays", "Holidays You have 25 days a year"),
                new Chunk(2, "Holidays", "Ask your manager first"));
    }

    @Test
    void splitsALongPageIntoOverlappingChunks() throws IOException {
        List<Chunk> chunks = chunker.splitIntoOverlappingChunks(pdf(Collections.nCopies(60, "Employees agree on the days with their manager in advance")));

        assertThat(chunks).hasSizeGreaterThan(1);
        assertThat(chunks).allSatisfy(chunk -> assertThat(chunk.content()).hasSizeLessThanOrEqualTo(2000));
        String endOfFirst = chunks.get(0).content().substring(chunks.get(0).content().length() - 100);
        assertThat(chunks.get(1).content()).contains(endOfFirst);
    }

    @Test
    void returnsNothingForAPageWithoutText() throws IOException {
        assertThat(chunker.splitIntoOverlappingChunks(pdf(List.of()))).isEmpty();
    }

    @Test
    void rejectsABrokenPdf() {
        assertThatThrownBy(() -> chunker.splitIntoOverlappingChunks("%PDF-broken".getBytes()))
                .isInstanceOf(DocumentUnprocessableException.class);
    }

    /** One page for each list of lines. A line that starts with "# " is a heading, in larger text. */
    @SafeVarargs
    private static byte[] pdf(List<String>... pages) throws IOException {
        try (PDDocument document = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            for (List<String> lines : pages) {
                PDPage page = new PDPage();
                document.addPage(page);
                try (PDPageContentStream content = new PDPageContentStream(document, page)) {
                    content.beginText();
                    content.newLineAtOffset(50, 750);
                    for (String line : lines) {
                        boolean heading = line.startsWith("# ");
                        content.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), heading ? 16 : 10);
                        content.showText(heading ? line.substring(2) : line);
                        content.newLineAtOffset(0, -12);
                    }
                    content.endText();
                }
            }
            document.save(out);
            return out.toByteArray();
        }
    }
}
