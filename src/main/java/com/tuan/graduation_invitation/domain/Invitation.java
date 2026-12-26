package com.tuan.graduation_invitation.domain;

import com.tuan.graduation_invitation.domain.Enums.GuestGroup;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "invitations")
public class Invitation {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true, length = 120)
    private String slug;
    @Column(nullable = false, length = 150)
    private String guestName;
    @Column(length = 60)
    private String salutation;
    @Column(length = 500)
    private String customGreeting;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private GuestGroup guestGroup = GuestGroup.FRIENDS;
    @Column(nullable = false)
    private int openedCount;
    private Instant firstOpenedAt;
    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getGuestName() { return guestName; }
    public void setGuestName(String v) { this.guestName = v; }
    public String getSalutation() { return salutation; }
    public void setSalutation(String v) { this.salutation = v; }
    public String getCustomGreeting() { return customGreeting; }
    public void setCustomGreeting(String v) { this.customGreeting = v; }
    public GuestGroup getGuestGroup() { return guestGroup; }
    public void setGuestGroup(GuestGroup v) { this.guestGroup = v; }
    public int getOpenedCount() { return openedCount; }
    public Instant getFirstOpenedAt() { return firstOpenedAt; }
    public Instant getCreatedAt() { return createdAt; }

    public void markOpened() {
        openedCount++;
        if (firstOpenedAt == null) firstOpenedAt = Instant.now();
    }
}
