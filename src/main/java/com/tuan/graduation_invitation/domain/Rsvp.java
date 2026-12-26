package com.tuan.graduation_invitation.domain;

import com.tuan.graduation_invitation.domain.Enums.Attendance;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "rsvps")
public class Rsvp {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "invitation_id", nullable = false, unique = true)
    private Invitation invitation;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private Attendance attendance;
    @Column(nullable = false)
    private int guestCount = 1;
    @Column(length = 300)
    private String note;
    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    public Rsvp() {}
    public Rsvp(Invitation invitation) { this.invitation = invitation; }

    public Invitation getInvitation() { return invitation; }
    public Attendance getAttendance() { return attendance; }
    public int getGuestCount() { return guestCount; }
    public String getNote() { return note; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void update(Attendance attendance, int guestCount, String note) {
        this.attendance = attendance;
        this.guestCount = guestCount;
        this.note = note;
        this.updatedAt = Instant.now();
    }
}
