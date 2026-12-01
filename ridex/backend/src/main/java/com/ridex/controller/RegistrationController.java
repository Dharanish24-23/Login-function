package com.ridex.controller;

import com.ridex.dto.Dtos.*;
import com.ridex.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
public class RegistrationController {
    private final AuthService auth;

    public RegistrationController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping({"/api/auth/register", "/api/register/user"})
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse registerUser(@Valid @RequestBody RegisterRequest r) {
        return auth.register(r);
    }

    @PostMapping({"/api/auth/register/staff", "/api/register/staff"})
    @ResponseStatus(HttpStatus.CREATED)
    public MessageResponse registerStaff(@Valid @RequestBody StaffRegisterRequest r) {
        return auth.registerStaff(r);
    }
}
