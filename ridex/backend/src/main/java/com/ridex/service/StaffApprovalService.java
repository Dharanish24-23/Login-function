package com.ridex.service;

import com.ridex.dto.Dtos.*;
import com.ridex.entity.AccountStatus;
import com.ridex.entity.StaffRegistration;
import com.ridex.entity.User;
import com.ridex.exception.ApiException;
import com.ridex.repository.StaffRegistrationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class StaffApprovalService {
    private final StaffRegistrationRepository registrations;

    public StaffApprovalService(StaffRegistrationRepository registrations) {
        this.registrations = registrations;
    }

    @Transactional(readOnly = true)
    public StaffApprovalOverview overview(AccountStatus statusFilter) {
        long pending = registrations.countByStatus(AccountStatus.PENDING_APPROVAL);
        long approved = registrations.countByStatus(AccountStatus.APPROVED);
        long rejected = registrations.countByStatus(AccountStatus.REJECTED);
        long total = pending + approved + rejected;

        List<StaffRegistration> rows = statusFilter == null
                ? registrations.findAllByOrderByCreatedAtDesc()
                : registrations.findByStatusOrderByCreatedAtDesc(statusFilter);

        return new StaffApprovalOverview(
                new StaffApprovalStats(total, pending, approved, rejected),
                rows.stream().map(StaffRegistrationResponse::from).toList());
    }

    @Transactional
    public StaffRegistrationResponse approve(String adminEmail, Long requestId) {
        StaffRegistration reg = find(requestId);
        if (reg.getStatus() == AccountStatus.APPROVED)
            throw new ApiException(HttpStatus.CONFLICT, "This staff request is already approved.");

        reg.setStatus(AccountStatus.APPROVED);
        reg.setRejectionReason(null);
        reg.setReviewedBy(adminEmail);
        reg.setReviewedAt(Instant.now());

        User user = reg.getUser();
        user.setStatus(AccountStatus.APPROVED);
        user.setEnabled(true);

        return StaffRegistrationResponse.from(reg);
    }

    @Transactional
    public StaffRegistrationResponse reject(String adminEmail, Long requestId, String reason) {
        StaffRegistration reg = find(requestId);
        if (reg.getStatus() == AccountStatus.REJECTED)
            throw new ApiException(HttpStatus.CONFLICT, "This staff request is already rejected.");

        String cleanReason = (reason != null && !reason.trim().isEmpty())
                ? reason.trim()
                : "Application did not meet approval requirements.";

        reg.setStatus(AccountStatus.REJECTED);
        reg.setRejectionReason(cleanReason);
        reg.setReviewedBy(adminEmail);
        reg.setReviewedAt(Instant.now());

        User user = reg.getUser();
        user.setStatus(AccountStatus.REJECTED);
        user.setEnabled(false);

        return StaffRegistrationResponse.from(reg);
    }

    private StaffRegistration find(Long id) {
        return registrations.findWithUserById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Staff registration request not found."));
    }
}
