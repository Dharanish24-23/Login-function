package com.ridex.controller;

import com.ridex.dto.Dtos.StaffOverview;
import com.ridex.service.AdminService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/staff")
@PreAuthorize("hasAnyRole('ADMIN','STAFF')")
public class StaffController {
    private final AdminService admin;

    public StaffController(AdminService admin) { this.admin = admin; }

    @GetMapping("/overview")
    public StaffOverview overview() { return admin.staffOverview(); }
}
