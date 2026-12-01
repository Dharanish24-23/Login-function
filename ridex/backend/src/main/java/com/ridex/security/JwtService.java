package com.ridex.security;

import com.ridex.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.time.Duration;
import java.util.Date;

@Service
public class JwtService {
    private final SecretKey key;
    private final long normalMinutes;
    private final long rememberMinutes;

    public JwtService(@Value("${ridex.jwt.secret}") String secret,
                      @Value("${ridex.jwt.expiration-minutes}") long normalMinutes,
                      @Value("${ridex.jwt.remember-me-minutes}") long rememberMinutes) {
        this.key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
        this.normalMinutes = normalMinutes;
        this.rememberMinutes = rememberMinutes;
    }

    public long ttlSeconds(boolean remember) {
        return Duration.ofMinutes(remember ? rememberMinutes : normalMinutes).toSeconds();
    }

    public String generate(User user, boolean remember) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .subject(user.getEmail())
                .claim("role", user.getRole().name())   // informational only - the backend re-reads the role from the DB
                .issuedAt(new Date(now))
                .expiration(new Date(now + ttlSeconds(remember) * 1000))
                .signWith(key)
                .compact();
    }

    /** Throws JwtException (incl. ExpiredJwtException) if the token is invalid. */
    public Claims parse(String token) {
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    }
}
