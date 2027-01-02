package com.rag.ingestion.utils;

import com.rag.ingestion.model.Chunk;
import com.rag.ingestion.settings.exceptions.document.DocumentUnprocessableException;
import com.rag.ingestion.settings.exceptions.document.FailureReason;
import com.rag.ingestion.utils.PdfLineExtractor.Line;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.encryption.InvalidPasswordException;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Component
public class PdfChunker {

    private static final int SIZE = 2000;      // characters
    private static final int OVERLAP = 200;

    public List<Chunk> splitIntoOverlappingChunks(byte[] pdf) {
        try (PDDocument document = Loader.loadPDF(pdf)) {
            return splitByPageAndHeading(PdfLineExtractor.extract(document));
        } catch (InvalidPasswordException e) {
            throw new DocumentUnprocessableException(FailureReason.PASSWORD_PROTECTED, "The document is password-protected", e);
        } catch (IOException e) {
            throw new DocumentUnprocessableException(FailureReason.CORRUPTED, "Cannot read the document", e);
        }
    }

    private static List<Chunk> splitByPageAndHeading(List<Line> lines) {
        List<Chunk> chunks = new ArrayList<>();
        StringBuilder text = new StringBuilder();
        String section = null;
        Line previous = null;

        for (Line line : lines) {
            boolean afterHeading = previous != null && previous.heading();
            boolean newPage = previous != null && previous.page() != line.page();
            if (newPage || line.heading() && !afterHeading) {
                addOverlappingChunks(chunks, previous, section, text);
            }
            if (line.heading()) {
                section = line.text();
            }
            text.append(line.text()).append(' ');
            previous = line;
        }
        addOverlappingChunks(chunks, previous, section, text);
        return chunks;
    }

    private static void addOverlappingChunks(List<Chunk> chunks, Line last, String section, StringBuilder buffer) {
        String text = buffer.toString().strip();
        buffer.setLength(0);
        int start = 0;
        while (start < text.length()) {
            int end = Math.min(start + SIZE, text.length());
            if (end < text.length()) {
                int space = text.lastIndexOf(' ', end);     // don't cut a word in half
                if (space > start + OVERLAP) {
                    end = space;
                }
            }
            chunks.add(new Chunk(last.page(), section, text.substring(start, end).strip()));
            if (end == text.length()) {
                break;
            }
            start = end - OVERLAP;
        }
    }
}
