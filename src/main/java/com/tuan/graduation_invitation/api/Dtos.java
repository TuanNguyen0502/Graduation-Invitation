package com.tuan.graduation_invitation.api;

import com.tuan.graduation_invitation.domain.*;
import com.tuan.graduation_invitation.domain.Enums.*;
import jakarta.validation.constraints.*;
import java.time.Instant;

public final class Dtos {
    private Dtos() {}

    public record PageOf<T>(java.util.List<T> content, boolean last, int number) {
        static <T> PageOf<T> of(org.springframework.data.domain.Page<T> p) { return new PageOf<>(p.getContent(), p.isLast(), p.getNumber()); }
    }

    public record RsvpView(Attendance attendance, int guestCount, String note) {
        static RsvpView of(Rsvp r) { return r == null ? null : new RsvpView(r.getAttendance(), r.getGuestCount(), r.getNote()); }
    }

    public record InvitationView(String slug, String guestName, String salutation, String customGreeting,
                                 GuestGroup guestGroup, RsvpView rsvp) {
        static InvitationView of(Invitation i, Rsvp r) {
            return new InvitationView(i.getSlug(), i.getGuestName(), i.getSalutation(), i.getCustomGreeting(),
                    i.getGuestGroup(), RsvpView.of(r));
        }
    }

    public record UpsertRsvpRequest(@NotNull Attendance attendance,
                                    @Min(1) @Max(5) int guestCount,
                                    @Size(max = 300) String note) {}

    public record CreateWishRequest(@NotBlank @Size(max = 150) String authorName,
                                    @Size(max = 80) String relationshipLabel,
                                    GuestGroup guestGroup,
                                    @NotBlank @Size(max = 1500) String message,
                                    String invitationSlug) {}

    public record WishView(Long id, String authorName, String relationshipLabel, GuestGroup guestGroup,
                           String message, boolean pinned, Instant createdAt) {
        static WishView of(Wish w) {
            return new WishView(w.getId(), w.getAuthorName(), w.getRelationshipLabel(), w.getGuestGroup(),
                    w.getMessage(), w.isPinned(), w.getCreatedAt());
        }
    }

    public record AdminWishView(Long id, String authorName, String relationshipLabel, GuestGroup guestGroup,
                                String message, WishStatus status, boolean pinned, Instant createdAt) {
        static AdminWishView of(Wish w) {
            return new AdminWishView(w.getId(), w.getAuthorName(), w.getRelationshipLabel(), w.getGuestGroup(),
                    w.getMessage(), w.getStatus(), w.isPinned(), w.getCreatedAt());
        }
    }

    public record ModerationRequest(WishStatus status, Boolean pinned) {}

    public record CreateInvitationRequest(@NotBlank @Size(max = 150) String guestName,
                                          @Size(max = 60) String salutation,
                                          @Size(max = 500) String customGreeting,
                                          GuestGroup guestGroup) {}

    public record AdminInvitationView(Long id, String slug, String guestName, String salutation,
                                      String customGreeting, GuestGroup guestGroup, int openedCount,
                                      Instant firstOpenedAt, RsvpView rsvp) {}

    public record DashboardView(long invitations, long openedInvitations, long attending, long maybe,
                                long declined, long attendingHeadcount, long wishesPending, long wishesApproved) {}
}
