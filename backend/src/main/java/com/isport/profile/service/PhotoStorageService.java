package com.isport.profile.service;

import com.isport.common.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

/** Enregistre les photos de profil sur le disque (dossier app.upload-dir, « uploads » par défaut). */
@Service
public class PhotoStorageService {

    private static final String PUBLIC_PREFIX = "/uploads/profile-photos/";

    private final Path photosDir;

    public PhotoStorageService(@Value("${app.upload-dir:uploads}") String uploadDir) {
        this.photosDir = Paths.get(uploadDir, "profile-photos").toAbsolutePath().normalize();
    }

    /** Vérifie que le fichier est bien une image, l'enregistre et renvoie son adresse publique. */
    public String store(Long userId, MultipartFile file) {
        if (file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "EMPTY_FILE");
        }

        byte[] header;
        try (InputStream in = file.getInputStream()) {
            header = in.readNBytes(12);
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "STORAGE_ERROR");
        }

        // L'extension vient du contenu réel du fichier, jamais de son nom (pas de fichier déguisé).
        String extension = detectExtension(header);
        if (extension == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_IMAGE");
        }

        String fileName = "user-" + userId + "-" + UUID.randomUUID() + "." + extension;
        try {
            Files.createDirectories(photosDir);
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, photosDir.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "STORAGE_ERROR");
        }
        return PUBLIC_PREFIX + fileName;
    }

    /** Supprime une ancienne photo ; ignore les adresses qui ne pointent pas vers notre dossier. */
    public void delete(String publicUrl) {
        if (publicUrl == null || !publicUrl.startsWith(PUBLIC_PREFIX)) {
            return;
        }
        Path target = photosDir.resolve(publicUrl.substring(PUBLIC_PREFIX.length())).normalize();
        if (!target.startsWith(photosDir)) {
            return;
        }
        try {
            Files.deleteIfExists(target);
        } catch (IOException ignored) {
            // une photo orpheline sur le disque n'est pas grave
        }
    }

    /** Reconnaît JPEG, PNG, GIF et WebP à leurs premiers octets. */
    private String detectExtension(byte[] h) {
        if (h.length >= 3 && (h[0] & 0xFF) == 0xFF && (h[1] & 0xFF) == 0xD8 && (h[2] & 0xFF) == 0xFF) {
            return "jpg";
        }
        if (h.length >= 4 && (h[0] & 0xFF) == 0x89 && h[1] == 'P' && h[2] == 'N' && h[3] == 'G') {
            return "png";
        }
        if (h.length >= 4 && new String(h, 0, 4, StandardCharsets.US_ASCII).equals("GIF8")) {
            return "gif";
        }
        if (h.length >= 12 && new String(h, 0, 4, StandardCharsets.US_ASCII).equals("RIFF")
                && new String(h, 8, 4, StandardCharsets.US_ASCII).equals("WEBP")) {
            return "webp";
        }
        return null;
    }
}
