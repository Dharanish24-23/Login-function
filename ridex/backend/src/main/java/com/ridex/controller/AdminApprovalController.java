package com.ridex.controller;

import com.ridex.dto.Dtos.*;
import com.ridex.entity.AccountStatus;
import com.ridex.service.StaffApprovalService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/staff-requests")
@PreAuthorize("hasRole('ADMIN')")
public class AdminApprovalController {
    private final StaffApprovalService approvals;

    public AdminApprovalController(StaffApprovalService approvals) {
        this.approvals = approvals;
    }

    @GetMapping
    public StaffApprovalOverview list(@RequestParam(required = false) AccountStatus status) {
        return approvals.overview(status);
    }

    @PostMapping("/{id}/approve")
    public StaffRegistrationResponse approve(@PathVariable Long id, Authentication a) {
        return approvals.approve(a.getName(), id);
    }

    @PostMapping("/{id}/reject")
    public StaffRegistrationResponse reject(@PathVariable Long id,
                                            @Valid @RequestBody(required = false) RejectStaffRequest body,
                                            Authentication a) {
        return approvals.reject(a.getName(), id, body != null ? body.reason() : null);
    }
}
