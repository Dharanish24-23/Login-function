package com.ridex.service;

import com.ridex.dto.Dtos.*;
import com.ridex.entity.*;
import com.ridex.exception.ApiException;
import com.ridex.repository.PasswordResetTokenRepository;
import com.ridex.repository.StaffRegistrationRepository;
import com.ridex.repository.UserRepository;
import com.ridex.security.JwtService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class AuthService {
    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    private final SecureRandom random = new SecureRandom();

    private final UserRepository users;
    private final StaffRegistrationRepository staffRegistrations;
    private final PasswordResetTokenRepository resetTokens;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final String frontendUrl;
    private final long resetMinutes;

    public AuthService(UserRepository users, StaffRegistrationRepository staffRegistrations,
                       PasswordResetTokenRepository resetTokens, PasswordEncoder encoder, JwtService jwt,
                       @Value("${ridex.frontend-url}") String frontendUrl,
                       @Value("${ridex.reset-token-minutes}") long resetMinutes) {
        this.users = users;
        this.staffRegistrations = staffRegistrations;
        this.resetTokens = resetTokens;
        this.encoder = encoder;
        this.jwt = jwt;
        this.frontendUrl = frontendUrl;
        this.resetMinutes = resetMinutes;
    }

    /** 1) verify email + BCrypt password  2) verify selected role == DB role  3) verify account status  4) issue JWT. */
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        User user = users.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));
        if (!encoder.matches(req.password(), user.getPassword())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }
        if (user.getRole() != req.role()) {
            throw new ApiException(HttpStatus.FORBIDDEN,
                    "This account is not registered as " + req.role().name().toLowerCase() + ". Choose the correct role.");
        }
        if (user.getStatus() == AccountStatus.PENDING_APPROVAL) {
            throw new ApiException(HttpStatus.FORBIDDEN,
                    "Your staff registration is pending Admin approval. Please wait until an administrator approves your account.");
        }
        if (user.getStatus() == AccountStatus.REJECTED) {
            String reason = staffRegistrations.findByUserId(user.getId())
                    .map(StaffRegistration::getRejectionReason)
                    .filter(r -> r != null && !r.isBlank())
                    .map(r -> " Reason: " + r)
                    .orElse("");
            throw new ApiException(HttpStatus.FORBIDDEN,
                    "Your staff registration was rejected by an administrator." + reason);
        }
        if (!user.isLoginAllowed() || user.getStatus() == AccountStatus.DISABLED) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This account is disabled. Contact an administrator.");
        }
        return new AuthResponse(jwt.generate(user, req.rememberMe()), "Bearer",
                jwt.ttlSeconds(req.rememberMe()), UserResponse.from(user));
    }

    /** Public user registration ALWAYS creates an ACTIVE USER. Any client-supplied role is ignored. */
    @Transactional
    public UserResponse register(RegisterRequest req) {
        if (!req.password().equals(req.confirmPassword()))
            throw new ApiException(HttpStatus.BAD_REQUEST, "Passwords do not match.");
        String email = req.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email))
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        User u = User.builder()
                .fullName(req.fullName().trim())
                .email(email)
                .phone(req.phone().trim())
                .password(encoder.encode(req.password()))
                .role(Role.USER)
                .status(AccountStatus.ACTIVE)
                .enabled(true)
                .build();
        return UserResponse.from(users.save(u));
    }

    /** Public staff registration creates a disabled STAFF account in PENDING_APPROVAL until an ADMIN approves it. */
    @Transactional
    public MessageResponse registerStaff(StaffRegisterRequest req) {
        if (req.confirmPassword() != null && !req.password().equals(req.confirmPassword()))
            throw new ApiException(HttpStatus.BAD_REQUEST, "Passwords do not match.");
        String email = req.email().trim().toLowerCase();
        String employeeId = req.employeeId().trim();
        if (users.existsByEmailIgnoreCase(email))
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        if (staffRegistrations.existsByEmployeeIdIgnoreCase(employeeId))
            throw new ApiException(HttpStatus.CONFLICT, "A staff registration with this Employee ID already exists.");

        User staffUser = users.save(User.builder()
                .fullName(req.fullName().trim())
                .email(email)
                .phone(req.phone().trim())
                .password(encoder.encode(req.password()))
                .role(Role.STAFF)
                .status(AccountStatus.PENDING_APPROVAL)
                .enabled(false)
                .build());

        staffRegistrations.save(StaffRegistration.builder()
                .user(staffUser)
                .employeeId(employeeId)
                .department(req.department().trim())
                .address(req.address().trim())
                .status(AccountStatus.PENDING_APPROVAL)
                .build());

        log.info("Submitted staff registration request for {} (Employee ID: {})", email, employeeId);
        return new MessageResponse("Your registration has been submitted successfully. Please wait for Admin approval.");
    }

    /** Always answers the same way so attackers cannot discover which emails are registered. */
    @Transactional
    public MessageResponse forgotPassword(ForgotPasswordRequest req) {
        users.findByEmailIgnoreCase(req.email().trim()).filter(User::isLoginAllowed).ifPresent(user -> {
            resetTokens.invalidateAllForUser(user);
            byte[] raw = new byte[32];
            random.nextBytes(raw);
            String token = Base64.getUrlEncoder().withoutPadding().encodeToString(raw);
            resetTokens.save(PasswordResetToken.builder().user(user).tokenHash(sha256(token))
                    .expiresAt(Instant.now().plus(resetMinutes, ChronoUnit.MINUTES)).build());
            // TODO: plug in JavaMailSender here. Until then the link is written to the server log (dev only).
            log.info("PASSWORD RESET LINK for {} -> {}/reset-password?token={}", user.getEmail(), frontendUrl, token);
        });
        return new MessageResponse("If that email is registered, a reset link has been sent.");
    }

    @Transactional(readOnly = true)
    public MessageResponse verifyResetToken(String token) {
        if (token == null || token.isBlank())
            throw new ApiException(HttpStatus.BAD_REQUEST, "Reset token is required.");
        resetTokens.findByTokenHash(sha256(token.trim()))
                .filter(x -> !x.isUsed() && x.getExpiresAt().isAfter(Instant.now()))
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "This reset link is invalid or has expired."));
        return new MessageResponse("Reset token verified.");
    }

    @Transactional
    public MessageResponse resetPassword(ResetPasswordRequest req) {
        PasswordResetToken t = resetTokens.findByTokenHash(sha256(req.token().trim()))
                .filter(x -> !x.isUsed() && x.getExpiresAt().isAfter(Instant.now()))
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "This reset link is invalid or has expired."));
        t.getUser().setPassword(encoder.encode(req.newPassword()));
        t.setUsed(true);
        resetTokens.invalidateAllForUser(t.getUser());
        return new MessageResponse("Password updated. You can sign in now.");
    }

    private static String sha256(String s) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) { throw new IllegalStateException(e); }
    }
}
