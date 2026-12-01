package com.ridex.controller;

import com.ridex.dto.Dtos.*;
import com.ridex.service.AuthService;
import com.ridex.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;
    private final UserService users;

    public AuthController(AuthService auth, UserService users) { this.auth = auth; this.users = users; }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest r) { return auth.login(r); }

    @PostMapping("/forgot-password")
    public MessageResponse forgot(@Valid @RequestBody ForgotPasswordRequest r) { return auth.forgotPassword(r); }

    @GetMapping("/reset-password/verify")
    public MessageResponse verifyReset(@RequestParam String token) { return auth.verifyResetToken(token); }

    @PostMapping("/reset-password")
    public MessageResponse reset(@Valid @RequestBody ResetPasswordRequest r) { return auth.resetPassword(r); }

    /** Lets the frontend validate a stored token on page load. */
    @GetMapping("/me")
    public UserResponse me(Authentication a) { return users.me(a.getName()); }
}
