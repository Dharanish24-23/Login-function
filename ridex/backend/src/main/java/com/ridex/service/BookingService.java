package com.ridex.service;

import com.ridex.dto.Dtos.BookingResponse;
import com.ridex.entity.*;
import com.ridex.exception.ApiException;
import com.ridex.repository.BookingRepository;
import com.ridex.repository.UserRepository;
import com.ridex.repository.VehicleRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

@Service
public class BookingService {
    private final BookingRepository bookings;
    private final VehicleRepository vehicles;
    private final UserRepository users;

    public BookingService(BookingRepository bookings, VehicleRepository vehicles, UserRepository users) {
        this.bookings = bookings;
        this.vehicles = vehicles;
        this.users = users;
    }

    @Transactional
    public BookingResponse book(String email, Long vehicleId) {
        User user = users.findByEmailIgnoreCase(email).orElseThrow();
        if (bookings.findFirstByUserIdAndStatus(user.getId(), BookingStatus.ACTIVE).isPresent())
            throw new ApiException(HttpStatus.CONFLICT, "You already have an active ride. End it before booking another.");
        Vehicle v = vehicles.findByIdForUpdate(vehicleId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Vehicle not found."));
        if (v.getStatus() != VehicleStatus.AVAILABLE)
            throw new ApiException(HttpStatus.CONFLICT, "This vehicle is no longer available.");
        if (v.getBatteryLevel() < 10)
            throw new ApiException(HttpStatus.CONFLICT, "This vehicle's battery is too low to ride.");
        v.setStatus(VehicleStatus.IN_USE);
        Booking b = bookings.save(Booking.builder().user(user).vehicle(v).startTime(Instant.now()).build());
        return BookingResponse.from(b);
    }

    @Transactional(readOnly = true)
    public BookingResponse current(String email) {
        User user = users.findByEmailIgnoreCase(email).orElseThrow();
        return bookings.findFirstByUserIdAndStatus(user.getId(), BookingStatus.ACTIVE).map(BookingResponse::from).orElse(null);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> history(String email) {
        User user = users.findByEmailIgnoreCase(email).orElseThrow();
        return bookings.findByUserIdOrderByStartTimeDesc(user.getId()).stream().map(BookingResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> all() {
        return bookings.findAllByOrderByStartTimeDesc().stream().map(BookingResponse::from).toList();
    }

    /** User ends their own ride. */
    @Transactional
    public BookingResponse endMine(String email, Long bookingId) {
        Booking b = bookings.findWithDetailsById(bookingId).orElseThrow(this::notFound);
        if (!b.getUser().getEmail().equalsIgnoreCase(email)) throw notFound();   // never reveal other users' rides
        return finish(b);
    }

    /** Staff / admin completes any active ride. */
    @Transactional
    public BookingResponse complete(Long bookingId) {
        return finish(bookings.findWithDetailsById(bookingId).orElseThrow(this::notFound));
    }

    private BookingResponse finish(Booking b) {
        if (b.getStatus() != BookingStatus.ACTIVE)
            throw new ApiException(HttpStatus.CONFLICT, "This ride is already finished.");
        Instant end = Instant.now();
        long minutes = Math.max(1, Duration.between(b.getStartTime(), end).toMinutes());
        Vehicle v = vehicles.findByIdForUpdate(b.getVehicle().getId()).orElseThrow();
        b.setEndTime(end);
        b.setStatus(BookingStatus.COMPLETED);
        b.setAmount(v.getPricePerHour().multiply(BigDecimal.valueOf(minutes)).divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP));
        v.setBatteryLevel((int) Math.max(5, v.getBatteryLevel() - Math.max(1, minutes / 3)));
        v.setStatus(VehicleStatus.AVAILABLE);
        return BookingResponse.from(b);
    }

    private ApiException notFound() { return new ApiException(HttpStatus.NOT_FOUND, "Booking not found."); }
}
