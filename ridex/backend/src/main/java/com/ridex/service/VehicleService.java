package com.ridex.service;

import com.ridex.dto.Dtos.*;
import com.ridex.entity.*;
import com.ridex.exception.ApiException;
import com.ridex.repository.BookingRepository;
import com.ridex.repository.VehicleRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class VehicleService {
    private final VehicleRepository vehicles;
    private final BookingRepository bookings;

    public VehicleService(VehicleRepository vehicles, BookingRepository bookings) {
        this.vehicles = vehicles;
        this.bookings = bookings;
    }

    @Transactional(readOnly = true)
    public List<VehicleResponse> search(String q, VehicleType type, VehicleStatus status) {
        String needle = q == null ? "" : q.trim().toLowerCase();
        return vehicles.findAll().stream()
                .filter(v -> type == null || v.getType() == type)
                .filter(v -> status == null || v.getStatus() == status)
                .filter(v -> needle.isEmpty() || v.getLocation().toLowerCase().contains(needle)
                        || v.getName().toLowerCase().contains(needle))
                .sorted((a, b) -> Long.compare(a.getId(), b.getId()))
                .map(VehicleResponse::from).toList();
    }

    @Transactional
    public VehicleResponse create(VehicleRequest r) {
        Vehicle v = Vehicle.builder().name(r.name().trim()).type(r.type()).location(r.location().trim())
                .batteryLevel(r.batteryLevel()).pricePerHour(r.pricePerHour()).build();
        return VehicleResponse.from(vehicles.save(v));
    }

    @Transactional
    public VehicleResponse update(Long id, VehicleRequest r) {
        Vehicle v = find(id);
        v.setName(r.name().trim()); v.setType(r.type()); v.setLocation(r.location().trim());
        v.setBatteryLevel(r.batteryLevel()); v.setPricePerHour(r.pricePerHour());
        return VehicleResponse.from(v);
    }

    @Transactional
    public VehicleResponse setStatus(Long id, VehicleStatus status) {
        Vehicle v = vehicles.findByIdForUpdate(id).orElseThrow(this::notFound);
        if (v.getStatus() == VehicleStatus.IN_USE && status != VehicleStatus.IN_USE)
            throw new ApiException(HttpStatus.CONFLICT, "Vehicle is on an active ride. Complete the ride first.");
        if (status == VehicleStatus.IN_USE)
            throw new ApiException(HttpStatus.BAD_REQUEST, "A vehicle becomes In use only when a user books it.");
        v.setStatus(status);
        return VehicleResponse.from(v);
    }

    @Transactional
    public void delete(Long id) {
        Vehicle v = find(id);
        if (v.getStatus() == VehicleStatus.IN_USE)
            throw new ApiException(HttpStatus.CONFLICT, "Cannot delete a vehicle on an active ride.");
        if (bookings.findAll().stream().anyMatch(b -> b.getVehicle().getId().equals(id)))
            throw new ApiException(HttpStatus.CONFLICT, "Vehicle has ride history. Mark it as under maintenance instead.");
        vehicles.delete(v);
    }

    private Vehicle find(Long id) { return vehicles.findById(id).orElseThrow(this::notFound); }
    private ApiException notFound() { return new ApiException(HttpStatus.NOT_FOUND, "Vehicle not found."); }
}
