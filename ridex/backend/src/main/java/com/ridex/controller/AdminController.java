package com.ridex.controller;

import com.ridex.dto.Dtos.*;
import com.ridex.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    private final AdminService admin;

    public AdminController(AdminService admin) { this.admin = admin; }

    @GetMapping("/stats")
    public AdminStats stats() { return admin.stats(); }

    @GetMapping("/users")
    public List<UserResponse> users() { return admin.listUsers(); }

    @PostMapping("/users")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse create(@Valid @RequestBody CreateUserRequest r) { return admin.createUser(r); }

    @PatchMapping("/users/{id}/enabled")
    public UserResponse enabled(@PathVariable Long id, @RequestBody EnabledRequest r, Authentication a) {
        return admin.setEnabled(a.getName(), id, r.enabled());
    }
}
