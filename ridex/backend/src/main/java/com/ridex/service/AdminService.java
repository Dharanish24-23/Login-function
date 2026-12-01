package com.ridex.service;

import com.ridex.dto.Dtos.*;
import com.ridex.entity.*;
import com.ridex.exception.ApiException;
import com.ridex.repository.BookingRepository;
import com.ridex.repository.StaffRegistrationRepository;
import com.ridex.repository.UserRepository;
import com.ridex.repository.VehicleRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminService {
    private final UserRepository users;
    private final StaffRegistrationRepository staffRegistrations;
    private final VehicleRepository vehicles;
    private final BookingRepository bookings;
    private final PasswordEncoder encoder;

    public AdminService(UserRepository users, StaffRegistrationRepository staffRegistrations,
                        VehicleRepository vehicles, BookingRepository bookings, PasswordEncoder encoder) {
        this.users = users;
        this.staffRegistrations = staffRegistrations;
        this.vehicles = vehicles;
        this.bookings = bookings;
        this.encoder = encoder;
    }

    @Transactional(readOnly = true)
    public AdminStats stats() {
        long activeStaff = users.countByRoleAndStatusIn(Role.STAFF, List.of(AccountStatus.ACTIVE, AccountStatus.APPROVED));
        long pendingStaff = staffRegistrations.countByStatus(AccountStatus.PENDING_APPROVAL);
        return new AdminStats(users.countByRole(Role.USER), activeStaff, vehicles.count(),
                vehicles.countByStatus(VehicleStatus.AVAILABLE), bookings.countByStatus(BookingStatus.ACTIVE),
                bookings.totalRevenue(), pendingStaff);
    }

    @Transactional(readOnly = true)
    public StaffOverview staffOverview() {
        return new StaffOverview(vehicles.countByStatus(VehicleStatus.AVAILABLE), vehicles.countByStatus(VehicleStatus.IN_USE),
                vehicles.countByStatus(VehicleStatus.MAINTENANCE), bookings.countByStatus(BookingStatus.ACTIVE));
    }

    @Transactional(readOnly = true)
    public List<UserResponse> listUsers() {
        return users.findAllByOrderByIdAsc().stream().map(UserResponse::from).toList();
    }

    /** The only way to directly provision ADMIN / STAFF accounts. Protected by /api/admin/** -> ROLE_ADMIN. */
    @Transactional
    public UserResponse createUser(CreateUserRequest r) {
        String email = r.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email))
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        User u = User.builder().fullName(r.fullName().trim()).email(email).phone(r.phone().trim())
                .password(encoder.encode(r.password())).role(r.role())
                .status(AccountStatus.ACTIVE).enabled(true).build();
        return UserResponse.from(users.save(u));
    }

    @Transactional
    public UserResponse setEnabled(String actingEmail, Long id, boolean enabled) {
        User u = users.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        if (u.getEmail().equalsIgnoreCase(actingEmail))
            throw new ApiException(HttpStatus.BAD_REQUEST, "You cannot disable your own account.");
        if (u.getStatus() == AccountStatus.PENDING_APPROVAL || u.getStatus() == AccountStatus.REJECTED)
            throw new ApiException(HttpStatus.BAD_REQUEST, "Use Staff Approvals to approve or reject pending staff requests.");
        u.setEnabled(enabled);
        if (!enabled) {
            u.setStatus(AccountStatus.DISABLED);
        } else {
            boolean isApprovedStaff = u.getRole() == Role.STAFF && staffRegistrations.existsByUserId(u.getId());
            u.setStatus(isApprovedStaff ? AccountStatus.APPROVED : AccountStatus.ACTIVE);
        }
        return UserResponse.from(u);
    }
}
