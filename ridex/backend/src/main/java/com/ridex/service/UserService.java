package com.ridex.service;

import com.ridex.dto.Dtos.*;
import com.ridex.entity.User;
import com.ridex.exception.ApiException;
import com.ridex.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {
    private final UserRepository users;

    public UserService(UserRepository users) { this.users = users; }

    @Transactional(readOnly = true)
    public UserResponse me(String email) { return UserResponse.from(find(email)); }

    @Transactional
    public UserResponse updateProfile(String email, ProfileRequest r) {
        User u = find(email);
        u.setFullName(r.fullName().trim());
        u.setPhone(r.phone().trim());
        return UserResponse.from(u);
    }

    private User find(String email) {
        return users.findByEmailIgnoreCase(email).orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Account not found."));
    }
}
