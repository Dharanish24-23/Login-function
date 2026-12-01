package com.ridex.repository;

import com.ridex.entity.AccountStatus;
import com.ridex.entity.StaffRegistration;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StaffRegistrationRepository extends JpaRepository<StaffRegistration, Long> {
    @EntityGraph(attributePaths = "user")
    List<StaffRegistration> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = "user")
    List<StaffRegistration> findByStatusOrderByCreatedAtDesc(AccountStatus status);

    @EntityGraph(attributePaths = "user")
    Optional<StaffRegistration> findWithUserById(Long id);

    Optional<StaffRegistration> findByUserId(Long userId);

    boolean existsByUserId(Long userId);

    boolean existsByEmployeeIdIgnoreCase(String employeeId);

    long countByStatus(AccountStatus status);
}
