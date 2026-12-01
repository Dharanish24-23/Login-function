package com.ridex.dto;

import com.ridex.entity.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class Dtos {
    private Dtos() {}

    public static final String PASSWORD_RULE = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,72}$";
    public static final String PASSWORD_MSG = "Password must be 8-72 characters with upper-case, lower-case and a number";
    public static final String PHONE_RULE = "^\\+?[0-9][0-9\\s-]{7,15}$";

    // ---------- auth ----------
    public record LoginRequest(
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") String email,
            @NotBlank(message = "Password is required") String password,
            @NotNull(message = "Select a role") Role role,
            boolean rememberMe) {}

    public record RegisterRequest(
            @NotBlank(message = "Full name is required") @Size(min = 2, max = 80) String fullName,
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") @Size(max = 120) String email,
            @NotBlank(message = "Phone is required") @Pattern(regexp = PHONE_RULE, message = "Enter a valid phone number") String phone,
            @NotBlank(message = "Password is required") @Pattern(regexp = PASSWORD_RULE, message = PASSWORD_MSG) String password,
            @NotBlank(message = "Confirm your password") String confirmPassword) {}

    public record StaffRegisterRequest(
            @NotBlank(message = "Full name is required") @Size(min = 2, max = 80) String fullName,
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") @Size(max = 120) String email,
            @NotBlank(message = "Phone is required") @Pattern(regexp = PHONE_RULE, message = "Enter a valid phone number") String phone,
            @NotBlank(message = "Password is required") @Pattern(regexp = PASSWORD_RULE, message = PASSWORD_MSG) String password,
            String confirmPassword,
            @NotBlank(message = "Employee ID is required") @Size(min = 2, max = 50) String employeeId,
            @NotBlank(message = "Department is required") @Size(min = 2, max = 80) String department,
            @NotBlank(message = "Address is required") @Size(min = 5, max = 250) String address) {}

    public record ForgotPasswordRequest(
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") String email) {}

    public record ResetPasswordRequest(
            @NotBlank(message = "Reset token is required") String token,
            @NotBlank(message = "Password is required") @Pattern(regexp = PASSWORD_RULE, message = PASSWORD_MSG) String newPassword) {}

    public record AuthResponse(String token, String tokenType, long expiresInSeconds, UserResponse user) {}
    public record MessageResponse(String message) {}

    // ---------- users ----------
    public record UserResponse(Long id, String fullName, String email, String phone, Role role,
                               AccountStatus status, boolean enabled, Instant createdAt) {
        public static UserResponse from(User u) {
            return new UserResponse(u.getId(), u.getFullName(), u.getEmail(), u.getPhone(), u.getRole(),
                    u.getStatus(), u.isEnabled(), u.getCreatedAt());
        }
    }

    public record StaffRegistrationResponse(Long id, Long userId, String fullName, String email, String phone,
                                            String employeeId, String department, String address,
                                            AccountStatus status, String rejectionReason, String reviewedBy,
                                            Instant reviewedAt, Instant createdAt) {
        public static StaffRegistrationResponse from(StaffRegistration s) {
            User u = s.getUser();
            return new StaffRegistrationResponse(s.getId(), u.getId(), u.getFullName(), u.getEmail(), u.getPhone(),
                    s.getEmployeeId(), s.getDepartment(), s.getAddress(), s.getStatus(), s.getRejectionReason(),
                    s.getReviewedBy(), s.getReviewedAt(), s.getCreatedAt());
        }
    }

    public record StaffApprovalStats(long totalRequests, long pendingRequests, long approvedRequests, long rejectedRequests) {}

    public record StaffApprovalOverview(StaffApprovalStats stats, List<StaffRegistrationResponse> requests) {}

    public record RejectStaffRequest(@Size(max = 300, message = "Rejection reason must be at most 300 characters") String reason) {}

    public record CreateUserRequest(
            @NotBlank @Size(min = 2, max = 80) String fullName,
            @NotBlank @Email @Size(max = 120) String email,
            @NotBlank @Pattern(regexp = PHONE_RULE, message = "Enter a valid phone number") String phone,
            @NotBlank @Pattern(regexp = PASSWORD_RULE, message = PASSWORD_MSG) String password,
            @NotNull Role role) {}

    public record EnabledRequest(boolean enabled) {}

    public record ProfileRequest(
            @NotBlank @Size(min = 2, max = 80) String fullName,
            @NotBlank @Pattern(regexp = PHONE_RULE, message = "Enter a valid phone number") String phone) {}

    // ---------- vehicles ----------
    public record VehicleRequest(
            @NotBlank @Size(max = 80) String name,
            @NotNull VehicleType type,
            @NotBlank @Size(max = 120) String location,
            @Min(0) @Max(100) int batteryLevel,
            @NotNull @DecimalMin("0.0") BigDecimal pricePerHour) {}

    public record VehicleStatusRequest(@NotNull VehicleStatus status) {}

    public record VehicleResponse(Long id, String name, VehicleType type, String location, int batteryLevel,
                                  BigDecimal pricePerHour, VehicleStatus status) {
        public static VehicleResponse from(Vehicle v) {
            return new VehicleResponse(v.getId(), v.getName(), v.getType(), v.getLocation(), v.getBatteryLevel(),
                    v.getPricePerHour(), v.getStatus());
        }
    }

    // ---------- bookings ----------
    public record BookRequest(@NotNull Long vehicleId) {}

    public record BookingResponse(Long id, Long vehicleId, String vehicleName, VehicleType vehicleType,
                                  BigDecimal pricePerHour, Long userId, String userName, Instant startTime,
                                  Instant endTime, BookingStatus status, BigDecimal amount) {
        public static BookingResponse from(Booking b) {
            return new BookingResponse(b.getId(), b.getVehicle().getId(), b.getVehicle().getName(),
                    b.getVehicle().getType(), b.getVehicle().getPricePerHour(), b.getUser().getId(),
                    b.getUser().getFullName(), b.getStartTime(), b.getEndTime(), b.getStatus(), b.getAmount());
        }
    }

    // ---------- dashboards ----------
    public record AdminStats(long totalUsers, long totalStaff, long totalVehicles, long availableVehicles,
                             long activeRides, BigDecimal revenue, long pendingStaffRequests) {}

    public record StaffOverview(long availableVehicles, long inUseVehicles, long maintenanceVehicles, long activeRides) {}
}
