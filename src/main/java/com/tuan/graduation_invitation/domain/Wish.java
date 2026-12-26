package com.tuan.graduation_invitation.domain;

import com.tuan.graduation_invitation.domain.Enums.GuestGroup;
import com.tuan.graduation_invitation.domain.Enums.WishStatus;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "wishes", indexes = @Index(name = "idx_wishes_wall", columnList = "status, pinned, createdAt"))
public class Wish {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "invitation_id")
    private Invitation invitation;
    @Column(nullable = false, length = 150)
    private String authorName;
    @Column(length = 80)
    private String relationshipLabel;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private GuestGroup guestGroup = GuestGroup.FRIENDS;
    @Column(nullable = false, length = 1500)
    private String message;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private WishStatus status = WishStatus.PENDING;
    @Column(nullable = false)
    private boolean pinned;
    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public Invitation getInvitation() { return invitation; }
    public void setInvitation(Invitation v) { this.invitation = v; }
    public String getAuthorName() { return authorName; }
    public void setAuthorName(String v) { this.authorName = v; }
    public String getRelationshipLabel() { return relationshipLabel; }
    public void setRelationshipLabel(String v) { this.relationshipLabel = v; }
    public GuestGroup getGuestGroup() { return guestGroup; }
    public void setGuestGroup(GuestGroup v) { this.guestGroup = v; }
    public String getMessage() { return message; }
    public void setMessage(String v) { this.message = v; }
    public WishStatus getStatus() { return status; }
    public void setStatus(WishStatus v) { this.status = v; }
    public boolean isPinned() { return pinned; }
    public void setPinned(boolean v) { this.pinned = v; }
    public Instant getCreatedAt() { return createdAt; }
}
