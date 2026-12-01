package com.ridex.repository;

import com.ridex.entity.AccountStatus;
import com.ridex.entity.Role;
import com.ridex.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    long countByRole(Role role);
    long countByRoleAndStatusIn(Role role, Collection<AccountStatus> statuses);
    List<User> findAllByOrderByIdAsc();
}
