package com.tuan.graduation_invitation.domain;

import com.tuan.graduation_invitation.domain.Enums.*;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface RsvpRepository extends JpaRepository<Rsvp, Long> {
    Optional<Rsvp> findByInvitation(Invitation invitation);
    @Query("select coalesce(sum(r.guestCount),0) from Rsvp r where r.attendance = com.tuan.graduation_invitation.domain.Enums.Attendance.ATTENDING")
    long attendingHeadcount();
    long countByAttendance(Attendance attendance);
}
