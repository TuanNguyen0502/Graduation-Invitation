# Graduation Invitation

A personalized invitation and wish-collection site for a single graduation ceremony, kept afterwards as a memento.

## Language

**Ceremony**:
The one graduation event (HCMUTE, 09/01/2027, 11:00) the site is about. There is exactly one.
_Avoid_: Event (as a stored entity)

**Honoree**:
The graduate being celebrated and the owner/admin of the site.
_Avoid_: Host, graduate

**Invitation**:
A personalized link addressed to one **Guest**, carrying their greeting and **RSVP**.
_Avoid_: Invite, ticket

**Guest**:
A person the **Honoree** invites, identified by their **Invitation**.
_Avoid_: Attendee, user, visitor

**RSVP**:
A **Guest**'s answer, given through their **Invitation**, on whether they will attend.
_Avoid_: Reply, confirmation

**Wish**:
A message of congratulation left on the public wall, with or without an **Invitation**.
_Avoid_: Comment, review, message

**Moderation**:
The **Honoree**'s review of each **Wish**; every **Wish** stays pending until approved or hidden.
_Avoid_: Approval flow

**Wish Wall**:
The public page listing approved **Wishes**.
_Avoid_: Guestbook, feed
