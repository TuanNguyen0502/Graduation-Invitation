package com.tuan.graduation_invitation.api;

import com.tuan.graduation_invitation.api.Dtos.*;
import com.tuan.graduation_invitation.domain.*;
import com.tuan.graduation_invitation.domain.Enums.*;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {
    private final InvitationRepository invitations;
    private final RsvpRepository rsvps;
    private final WishRepository wishes;

    public AdminController(InvitationRepository invitations, RsvpRepository rsvps, WishRepository wishes) {
        this.invitations = invitations;
        this.rsvps = rsvps;
        this.wishes = wishes;
    }

    @PostMapping("/invitations")
    @ResponseStatus(HttpStatus.CREATED)
    public AdminInvitationView create(@Valid @RequestBody CreateInvitationRequest req) {
        Invitation i = new Invitation();
        i.setGuestName(req.guestName().trim());
        i.setSalutation(req.salutation());
        i.setCustomGreeting(req.customGreeting());
        if (req.guestGroup() != null) i.setGuestGroup(req.guestGroup());
        String slug;
        do {
            slug = SlugGenerator.from(req.salutation(), req.guestName());
        } while (invitations.existsBySlug(slug));
        i.setSlug(slug);
        return view(invitations.save(i), null);
    }

    @GetMapping("/invitations")
    @Transactional(readOnly = true)
    public List<AdminInvitationView> list() {
        return invitations.findAll().stream()
                .map(i -> view(i, rsvps.findByInvitation(i).orElse(null))).toList();
    }

    private AdminInvitationView view(Invitation i, Rsvp r) {
        return new AdminInvitationView(i.getId(), i.getSlug(), i.getGuestName(), i.getSalutation(),
                i.getCustomGreeting(), i.getGuestGroup(), i.getOpenedCount(), i.getFirstOpenedAt(), RsvpView.of(r));
    }

    @GetMapping("/wishes")
    public PageOf<AdminWishView> wishes(@RequestParam(defaultValue = "PENDING") WishStatus status,
                                      @RequestParam(defaultValue = "0") int page,
                                      @RequestParam(defaultValue = "50") int size) {
        return PageOf.of(wishes.findByStatusOrderByCreatedAtDesc(status,
                PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100))).map(AdminWishView::of));
    }

    @PatchMapping("/wishes/{id}")
    @Transactional
    public AdminWishView moderate(@PathVariable Long id, @RequestBody ModerationRequest req) {
        Wish w = wishes.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Wish not found"));
        if (req.status() != null) w.setStatus(req.status());
        if (req.pinned() != null) w.setPinned(req.pinned());
        return AdminWishView.of(w);
    }

    @DeleteMapping("/wishes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        if (!wishes.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Wish not found");
        wishes.deleteById(id);
    }

    @GetMapping("/dashboard")
    public DashboardView dashboard() {
        long opened = invitations.findAll().stream().filter(i -> i.getOpenedCount() > 0).count();
        return new DashboardView(invitations.count(), opened,
                rsvps.countByAttendance(Attendance.ATTENDING), rsvps.countByAttendance(Attendance.MAYBE),
                rsvps.countByAttendance(Attendance.DECLINED), rsvps.attendingHeadcount(),
                wishes.countByStatus(WishStatus.PENDING), wishes.countByStatus(WishStatus.APPROVED));
    }
}
