package com.ridex.config;

import com.ridex.entity.*;
import com.ridex.repository.UserRepository;
import com.ridex.repository.VehicleRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/** Dev convenience: creates one account per role (hashed with BCrypt) and a few vehicles. Disable with SEED_ENABLED=false. */
@Component
public class DataSeeder implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository users;
    private final VehicleRepository vehicles;
    private final PasswordEncoder encoder;

    @Value("${ridex.seed.enabled}") private boolean enabled;
    @Value("${ridex.seed.admin-email}") private String adminEmail;
    @Value("${ridex.seed.admin-password}") private String adminPw;
    @Value("${ridex.seed.staff-email}") private String staffEmail;
    @Value("${ridex.seed.staff-password}") private String staffPw;
    @Value("${ridex.seed.user-email}") private String userEmail;
    @Value("${ridex.seed.user-password}") private String userPw;

    public DataSeeder(UserRepository users, VehicleRepository vehicles, PasswordEncoder encoder) {
        this.users = users;
        this.vehicles = vehicles;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        if (!enabled) return;
        seed("RideX Admin", adminEmail, "+919000000001", adminPw, Role.ADMIN);
        seed("RideX Staff", staffEmail, "+919000000002", staffPw, Role.STAFF);
        seed("Demo Rider", userEmail, "+919000000003", userPw, Role.USER);
        if (vehicles.count() == 0) {
            vehicle("Volt S1", VehicleType.SCOOTER, "RS Puram, Coimbatore", 92, "60");
            vehicle("Volt S2", VehicleType.SCOOTER, "Gandhipuram Bus Stand", 78, "60");
            vehicle("Zephyr E-Bike", VehicleType.BIKE, "Race Course Road", 85, "80");
            vehicle("Zephyr Classic", VehicleType.BIKE, "Peelamedu, Near PSG Tech", 64, "50");
            vehicle("Volt S3", VehicleType.SCOOTER, "Brookefields Mall", 40, "60");
            vehicle("Trail Rider", VehicleType.BIKE, "Singanallur", 100, "70");
        }
    }

    private void seed(String name, String email, String phone, String pw, Role role) {
        if (users.existsByEmailIgnoreCase(email)) return;
        users.save(User.builder().fullName(name).email(email.toLowerCase()).phone(phone)
                .password(encoder.encode(pw)).role(role).status(AccountStatus.ACTIVE).enabled(true).build());
        log.info("Seeded {} account: {}", role, email);
    }

    private void vehicle(String name, VehicleType t, String loc, int battery, String price) {
        vehicles.save(Vehicle.builder().name(name).type(t).location(loc).batteryLevel(battery)
                .pricePerHour(new BigDecimal(price)).build());
    }
}
