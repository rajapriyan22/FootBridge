package com.foodbridge.security;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

@Component
public class JwtTokenProvider {

    private static final Logger logger = LoggerFactory.getLogger(JwtTokenProvider.class);
    private static final String HMAC_SHA256 = "HmacSHA256";

    private final String jwtSecret;
    private final long jwtExpirationMs;
    private final ObjectMapper objectMapper;

    public JwtTokenProvider(
            @Value("${app.jwt.secret}") String jwtSecret,
            @Value("${app.jwt.expiration-ms:86400000}") long jwtExpirationMs) {
        this.jwtSecret = jwtSecret;
        this.jwtExpirationMs = jwtExpirationMs;
        this.objectMapper = new ObjectMapper();
    }

    public String generateToken(UserPrincipal userPrincipal) {
        try {
            long now = Instant.now().getEpochSecond();
            long exp = now + (jwtExpirationMs / 1000);

            Map<String, Object> header = new HashMap<>();
            header.put("alg", "HS256");
            header.put("typ", "JWT");

            Map<String, Object> payload = new HashMap<>();
            payload.put("sub", userPrincipal.getUsername());
            payload.put("userId", userPrincipal.getId());
            payload.put("role", userPrincipal.getRole().name());
            payload.put("fullName", userPrincipal.getFullName());
            payload.put("iat", now);
            payload.put("exp", exp);

            String encodedHeader = Base64.getUrlEncoder().withoutPadding().encodeToString(
                    objectMapper.writeValueAsString(header).getBytes(StandardCharsets.UTF_8));
            String encodedPayload = Base64.getUrlEncoder().withoutPadding().encodeToString(
                    objectMapper.writeValueAsString(payload).getBytes(StandardCharsets.UTF_8));

            String dataToSign = encodedHeader + "." + encodedPayload;
            String signature = sign(dataToSign, jwtSecret);

            return dataToSign + "." + signature;
        } catch (Exception e) {
            logger.error("Error creating JWT token", e);
            throw new RuntimeException("Could not generate JWT token", e);
        }
    }

    public String getEmailFromToken(String token) {
        try {
            JsonNode payloadNode = parsePayload(token);
            return payloadNode.get("sub").asText();
        } catch (Exception e) {
            logger.error("Error extracting email from token", e);
            return null;
        }
    }

    public boolean validateToken(String token) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length != 3) {
                return false;
            }

            String dataToSign = parts[0] + "." + parts[1];
            String expectedSignature = sign(dataToSign, jwtSecret);

            if (!MessageDigest.isEqual(parts[2].getBytes(StandardCharsets.UTF_8), expectedSignature.getBytes(StandardCharsets.UTF_8))) {
                logger.warn("JWT signature verification failed");
                return false;
            }

            JsonNode payload = parsePayload(token);
            long exp = payload.get("exp").asLong();
            if (Instant.now().getEpochSecond() > exp) {
                logger.warn("JWT token has expired");
                return false;
            }

            return true;
        } catch (Exception e) {
            logger.warn("JWT token validation exception: {}", e.getMessage());
            return false;
        }
    }

    private JsonNode parsePayload(String token) throws Exception {
        String[] parts = token.split("\\.");
        byte[] payloadBytes = Base64.getUrlDecoder().decode(parts[1]);
        return objectMapper.readTree(payloadBytes);
    }

    private String sign(String data, String key) throws Exception {
        Mac mac = Mac.getInstance(HMAC_SHA256);
        SecretKeySpec secretKeySpec = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), HMAC_SHA256);
        mac.init(secretKeySpec);
        byte[] signedBytes = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        return Base64.getUrlEncoder().withoutPadding().encodeToString(signedBytes);
    }
}
