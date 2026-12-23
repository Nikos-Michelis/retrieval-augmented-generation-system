package com.rag.ingestion.utils;

import com.rag.ingestion.model.Chunk;
import com.rag.ingestion.settings.exceptions.UnprocessableDocumentException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Component
public class PdfChunker {

    private static final int SIZE = 2000;      // characters
    private static final int OVERLAP = 200;

    public List<Chunk> split(byte[] pdf) {
        List<Chunk> chunks = new ArrayList<>();
        try (PDDocument document = Loader.loadPDF(pdf)) {
            PDFTextStripper stripper = new PDFTextStripper();
            for (int page = 1; page <= document.getNumberOfPages(); page++) {
                stripper.setStartPage(page);
                stripper.setEndPage(page);
                addChunks(chunks, page, clean(stripper.getText(document)));
            }
        } catch (IOException e) {
            throw new UnprocessableDocumentException("Cannot read the PDF", e);
        }
        return chunks;
    }

    private static void addChunks(List<Chunk> chunks, int page, String text) {
        int start = 0;
        while (start < text.length()) {
            int end = Math.min(start + SIZE, text.length());
            if (end < text.length()) {
                int space = text.lastIndexOf(' ', end);     // don't cut a word in half
                if (space > start + OVERLAP) {
                    end = space;
                }
            }
            chunks.add(new Chunk(page, text.substring(start, end).strip()));
            if (end == text.length()) {
                break;
            }
            start = end - OVERLAP;
        }
    }

    private static String clean(String text) {
        return text.replace("\0", "").replaceAll("\\s+", " ").strip();
    }
}