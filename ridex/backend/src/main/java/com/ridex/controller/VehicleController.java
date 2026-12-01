package com.ridex.controller;

import com.ridex.dto.Dtos.*;
import com.ridex.entity.VehicleStatus;
import com.ridex.entity.VehicleType;
import com.ridex.service.VehicleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {
    private final VehicleService vehicles;

    public VehicleController(VehicleService vehicles) { this.vehicles = vehicles; }

    @GetMapping
    public List<VehicleResponse> list(@RequestParam(required = false) String q,
                                      @RequestParam(required = false) VehicleType type,
                                      @RequestParam(required = false) VehicleStatus status) {
        return vehicles.search(q, type, status);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public VehicleResponse create(@Valid @RequestBody VehicleRequest r) { return vehicles.create(r); }

    @PutMapping("/{id}")
    public VehicleResponse update(@PathVariable Long id, @Valid @RequestBody VehicleRequest r) { return vehicles.update(id, r); }

    @PatchMapping("/{id}/status")
    public VehicleResponse status(@PathVariable Long id, @Valid @RequestBody VehicleStatusRequest r) {
        return vehicles.setStatus(id, r.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { vehicles.delete(id); }
}
