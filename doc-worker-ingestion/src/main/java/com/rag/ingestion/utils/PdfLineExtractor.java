package com.rag.ingestion.utils;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.pdfbox.text.TextPosition;

import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Reads the PDF line by line and marks the headings. A PDF has no headings of its own: this is a guess from the font. */
class PdfLineExtractor extends PDFTextStripper {

    private static final int MAX_HEADING_LENGTH = 120;
    private static final double LARGER = 1.15;      // compared with the most common size

    record Line(int page, String text, boolean heading) {
    }

    private record RawLine(int page, String text, int size, boolean bold) {
    }

    private final List<RawLine> lines = new ArrayList<>();
    private final StringBuilder text = new StringBuilder();
    private int size;
    private boolean bold = true;

    static List<Line> extract(PDDocument document) throws IOException {
        PdfLineExtractor extractor = new PdfLineExtractor();
        extractor.getText(document);
        int bodySize = extractor.mostCommonSize();
        boolean boldBody = extractor.isMostlyBold();
        return extractor.lines.stream()
                .map(line -> new Line(line.page(), line.text(), isHeading(line, bodySize, boldBody)))
                .toList();
    }

    private static boolean isHeading(RawLine line, int bodySize, boolean boldBody) {
        String text = line.text();
        boolean larger = line.size() > bodySize * LARGER;
        boolean bold = line.bold() && !boldBody && line.size() >= bodySize;
        return (larger || bold)
                && text.length() <= MAX_HEADING_LENGTH
                && text.chars().anyMatch(Character::isLetter)
                && !text.matches(".*[.,;:]");
    }

    private int mostCommonSize() {
        Map<Integer, Integer> characters = new HashMap<>();
        lines.forEach(line -> characters.merge(line.size(), line.text().length(), Integer::sum));
        return characters.entrySet().stream().max(Map.Entry.comparingByValue()).map(Map.Entry::getKey).orElse(0);
    }

    /** When most of the text is bold, bold says nothing about headings. */
    private boolean isMostlyBold() {
        int all = lines.stream().mapToInt(line -> line.text().length()).sum();
        int bold = lines.stream().filter(RawLine::bold).mapToInt(line -> line.text().length()).sum();
        return bold * 2 > all;
    }

    @Override
    protected void writeString(String word, List<TextPosition> positions) {
        text.append(word);
        for (TextPosition position : positions) {
            if (position.getUnicode() == null || position.getUnicode().isBlank()) {
                continue;
            }
            size = Math.max(size, Math.round(position.getFontSizeInPt() * 10));     // tenths of a point
            bold &= isBold(position);
        }
    }

    private static boolean isBold(TextPosition position) {
        String font = position.getFont().getName();
        return font != null && font.toLowerCase().contains("bold");
    }

    @Override
    protected void writeWordSeparator() {
        text.append(' ');
    }

    @Override
    protected void writeLineSeparator() {
        endLine();
    }

    @Override
    protected void endArticle() {
        endLine();      // the last line of a page has no separator
    }

    private void endLine() {
        String line = text.toString().replace("\0", "").replaceAll("\\s+", " ").strip();
        if (!line.isEmpty()) {
            lines.add(new RawLine(getCurrentPageNo(), line, size, bold));
        }
        text.setLength(0);
        size = 0;
        bold = true;
    }
}
