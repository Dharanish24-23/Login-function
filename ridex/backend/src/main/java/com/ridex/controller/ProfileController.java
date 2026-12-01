package com.ridex.controller;

import com.ridex.dto.Dtos.*;
import com.ridex.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    private final UserService users;

    public ProfileController(UserService users) { this.users = users; }

    @GetMapping
    public UserResponse get(Authentication a) { return users.me(a.getName()); }

    @PutMapping
    public UserResponse update(@Valid @RequestBody ProfileRequest r, Authentication a) { return users.updateProfile(a.getName(), r); }
}
