package com.tuan.graduation_invitation.api;

import java.security.SecureRandom;
import java.text.Normalizer;
import java.util.Locale;

final class SlugGenerator {
    private static final String ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private SlugGenerator() {}

    static String from(String salutation, String guestName) {
        String base = ((salutation == null ? "" : salutation + " ") + guestName);
        String ascii = Normalizer.normalize(base.replace('đ', 'd').replace('Đ', 'D'), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
        if (ascii.length() > 60) ascii = ascii.substring(0, 60).replaceAll("-+$", "");
        if (ascii.isEmpty()) ascii = "khach";
        StringBuilder suffix = new StringBuilder();
        for (int i = 0; i < 4; i++) suffix.append(ALPHABET.charAt(RANDOM.nextInt(ALPHABET.length())));
        return ascii + "-" + suffix;
    }
}
