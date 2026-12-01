package com.ridex.security;

import com.ridex.entity.User;
import com.ridex.repository.UserRepository;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * Validates the Bearer token, then loads the user from PostgreSQL and builds authorities
 * from the DATABASE role. A tampered or outdated "role" claim can never grant access.
 */
@Component
public class JwtAuthFilter extends OncePerRequestFilter {
    public static final String AUTH_ERROR = "ridex.authError";

    private final JwtService jwtService;
    private final UserRepository users;

    public JwtAuthFilter(JwtService jwtService, UserRepository users) {
        this.jwtService = jwtService;
        this.users = users;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String header = req.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ") && SecurityContextHolder.getContext().getAuthentication() == null) {
            try {
                String email = jwtService.parse(header.substring(7)).getSubject();
                User user = users.findByEmailIgnoreCase(email).orElse(null);
                if (user != null && user.isLoginAllowed()) {
                    var auth = new UsernamePasswordAuthenticationToken(
                            user.getEmail(), null, List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name())));
                    SecurityContextHolder.getContext().setAuthentication(auth);
                } else {
                    req.setAttribute(AUTH_ERROR, "Account unavailable. Please sign in again.");
                }
            } catch (ExpiredJwtException e) {
                req.setAttribute(AUTH_ERROR, "Session expired. Please sign in again.");
            } catch (JwtException | IllegalArgumentException e) {
                req.setAttribute(AUTH_ERROR, "Invalid session. Please sign in again.");
            }
        }
        chain.doFilter(req, res);
    }
}
