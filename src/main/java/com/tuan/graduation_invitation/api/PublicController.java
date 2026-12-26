package com.tuan.graduation_invitation.api;

import com.tuan.graduation_invitation.api.Dtos.*;
import com.tuan.graduation_invitation.domain.*;
import com.tuan.graduation_invitation.domain.Enums.GuestGroup;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1")
public class PublicController {
    private final InvitationRepository invitations;
    private final RsvpRepository rsvps;
    private final WishRepository wishes;

    public PublicController(InvitationRepository invitations, RsvpRepository rsvps, WishRepository wishes) {
        this.invitations = invitations;
        this.rsvps = rsvps;
        this.wishes = wishes;
    }

    private Invitation find(String slug) {
        return invitations.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invitation not found"));
    }

    @GetMapping("/invitations/{slug}")
    public InvitationView invitation(@PathVariable String slug) {
        Invitation i = find(slug);
        return InvitationView.of(i, rsvps.findByInvitation(i).orElse(null));
    }

    /** Called once per browser session by the client, so crawlers and SSR fetches are not counted. */
    @PostMapping("/invitations/{slug}/open")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void open(@PathVariable String slug) {
        find(slug).markOpened();
    }

    @PutMapping("/invitations/{slug}/rsvp")
    @Transactional
    public RsvpView rsvp(@PathVariable String slug, @Valid @RequestBody UpsertRsvpRequest req) {
        Invitation i = find(slug);
        Rsvp r = rsvps.findByInvitation(i).orElseGet(() -> new Rsvp(i));
        r.update(req.attendance(), req.guestCount(), req.note());
        return RsvpView.of(rsvps.save(r));
    }

    @GetMapping("/wishes")
    public PageOf<WishView> wall(@RequestParam(required = false) GuestGroup group,
                               @RequestParam(defaultValue = "0") int page,
                               @RequestParam(defaultValue = "12") int size) {
        return PageOf.of(wishes.wall(group, PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50)))
                .map(WishView::of));
    }

    @PostMapping("/wishes")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void createWish(@Valid @RequestBody CreateWishRequest req) {
        Wish w = new Wish();
        w.setAuthorName(req.authorName().trim());
        w.setRelationshipLabel(req.relationshipLabel());
        w.setMessage(req.message().trim());
        if (req.invitationSlug() != null && !req.invitationSlug().isBlank()) {
            Invitation i = find(req.invitationSlug());
            w.setInvitation(i);
            w.setGuestGroup(i.getGuestGroup());
        } else if (req.guestGroup() != null) {
            w.setGuestGroup(req.guestGroup());
        }
        wishes.save(w);
    }
}
