package com.ridex.repository;

import com.ridex.entity.Booking;
import com.ridex.entity.BookingStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    @EntityGraph(attributePaths = {"user", "vehicle"})
    List<Booking> findAllByOrderByStartTimeDesc();

    @EntityGraph(attributePaths = {"user", "vehicle"})
    List<Booking> findByUserIdOrderByStartTimeDesc(Long userId);

    @EntityGraph(attributePaths = {"user", "vehicle"})
    Optional<Booking> findFirstByUserIdAndStatus(Long userId, BookingStatus status);

    @EntityGraph(attributePaths = {"user", "vehicle"})
    Optional<Booking> findWithDetailsById(Long id);

    long countByStatus(BookingStatus status);

    @Query("select coalesce(sum(b.amount), 0) from Booking b where b.status = com.ridex.entity.BookingStatus.COMPLETED")
    BigDecimal totalRevenue();
}
