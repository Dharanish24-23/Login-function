package com.ridex.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "staff_registrations",
       uniqueConstraints = @UniqueConstraint(name = "uk_staff_employee_id", columnNames = "employeeId"))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class StaffRegistration {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false, length = 50)
    private String employeeId;

    @Column(nullable = false, length = 80)
    private String department;

    @Column(nullable = false, length = 250)
    private String address;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    @Builder.Default
    private AccountStatus status = AccountStatus.PENDING_APPROVAL;

    @Column(length = 300)
    private String rejectionReason;

    @Column(length = 120)
    private String reviewedBy;

    private Instant reviewedAt;

    @Column(nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
