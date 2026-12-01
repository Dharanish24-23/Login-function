package com.ridex.controller;

import com.ridex.dto.Dtos.*;
import com.ridex.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    private final BookingService bookings;

    public BookingController(BookingService bookings) { this.bookings = bookings; }

    // ---- USER ----
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BookingResponse book(@Valid @RequestBody BookRequest r, Authentication a) { return bookings.book(a.getName(), r.vehicleId()); }

    @GetMapping("/my/current")
    public ResponseEntity<BookingResponse> current(Authentication a) {
        BookingResponse b = bookings.current(a.getName());
        return b == null ? ResponseEntity.noContent().build() : ResponseEntity.ok(b);
    }

    @GetMapping("/my")
    public List<BookingResponse> mine(Authentication a) { return bookings.history(a.getName()); }

    @PostMapping("/my/{id}/end")
    public BookingResponse end(@PathVariable Long id, Authentication a) { return bookings.endMine(a.getName(), id); }

    // ---- STAFF / ADMIN ----
    @GetMapping
    public List<BookingResponse> all() { return bookings.all(); }

    @PostMapping("/{id}/complete")
    public BookingResponse complete(@PathVariable Long id) { return bookings.complete(id); }
}
