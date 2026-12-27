import "server-only";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "./db";
import { makeSlug } from "./slug";
import type { Attendance, GuestGroup, Invitation, Wish, WishPage, WishStatus } from "./model";

// Columns created by the old Hibernate schema may be BIT(1), which mysql2 returns as a Buffer.
const bool = (v: unknown) => (Buffer.isBuffer(v) ? v[0] === 1 : Boolean(v));
const iso = (v: unknown) => (v ? new Date(v as string | Date).toISOString() : null);

// ---------- public ----------

export async function getInvitation(slug: string): Promise<Invitation | null> {
  const [rows] = await db().query<RowDataPacket[]>(
    `SELECT i.slug, i.guest_name, i.salutation, i.custom_greeting, i.guest_group,
            r.attendance, r.guest_count, r.note
       FROM invitations i LEFT JOIN rsvps r ON r.invitation_id = i.id WHERE i.slug = ? LIMIT 1`, [slug]);
  const r = rows[0];
  if (!r) return null;
  return {
    slug: r.slug, guestName: r.guest_name, salutation: r.salutation, customGreeting: r.custom_greeting,
    guestGroup: r.guest_group as GuestGroup,
    rsvp: r.attendance ? { attendance: r.attendance as Attendance, guestCount: r.guest_count, note: r.note } : null,
  };
}

export async function markOpened(slug: string): Promise<void> {
  await db().query(
    `UPDATE invitations SET opened_count = opened_count + 1,
            first_opened_at = COALESCE(first_opened_at, UTC_TIMESTAMP(6)) WHERE slug = ?`, [slug]);
}

export async function upsertRsvp(slug: string, v: { attendance: Attendance; guestCount: number; note: string | null }): Promise<boolean> {
  const [rows] = await db().query<RowDataPacket[]>("SELECT id FROM invitations WHERE slug = ?", [slug]);
  if (!rows[0]) return false;
  await db().query(
    `INSERT INTO rsvps (invitation_id, attendance, guest_count, note, updated_at) VALUES (?, ?, ?, ?, UTC_TIMESTAMP(6))
     ON DUPLICATE KEY UPDATE attendance = VALUES(attendance), guest_count = VALUES(guest_count),
                             note = VALUES(note), updated_at = UTC_TIMESTAMP(6)`,
    [rows[0].id, v.attendance, v.guestCount, v.note]);
  return true;
}

function toWish(r: RowDataPacket): Wish {
  return {
    id: Number(r.id), authorName: r.author_name, relationshipLabel: r.relationship_label,
    guestGroup: r.guest_group, message: r.message, pinned: bool(r.pinned), createdAt: iso(r.created_at)!,
  };
}

export async function listApprovedWishes(group: GuestGroup | null, page: number, size: number): Promise<WishPage> {
  const [rows] = await db().query<RowDataPacket[]>(
    `SELECT id, author_name, relationship_label, guest_group, message, pinned, created_at FROM wishes
      WHERE status = 'APPROVED' AND (? IS NULL OR guest_group = ?)
      ORDER BY pinned DESC, created_at DESC, id DESC LIMIT ? OFFSET ?`,
    [group, group, size + 1, page * size]);
  return { content: rows.slice(0, size).map(toWish), last: rows.length <= size };
}

/** Wishes always start as PENDING; the host approves them in /admin. Returns false if the invitation slug is unknown. */
export async function insertWish(v: {
  authorName: string; relationshipLabel: string | null; guestGroup: GuestGroup | null; message: string; invitationSlug: string | null;
}): Promise<boolean> {
  let invitationId: number | null = null;
  let group: GuestGroup = v.guestGroup ?? "FRIENDS";
  if (v.invitationSlug) {
    const [rows] = await db().query<RowDataPacket[]>("SELECT id, guest_group FROM invitations WHERE slug = ?", [v.invitationSlug]);
    if (!rows[0]) return false;
    invitationId = Number(rows[0].id);
    group = rows[0].guest_group;
  }
  await db().query(
    `INSERT INTO wishes (invitation_id, author_name, relationship_label, guest_group, message, status, pinned, created_at)
     VALUES (?, ?, ?, ?, ?, 'PENDING', 0, UTC_TIMESTAMP(6))`,
    [invitationId, v.authorName, v.relationshipLabel, group, v.message]);
  return true;
}

// ---------- admin ----------

export async function createInvitation(v: { guestName: string; salutation: string | null; customGreeting: string | null; guestGroup: GuestGroup }) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = makeSlug(v.salutation, v.guestName);
    try {
      const [res] = await db().query<ResultSetHeader>(
        `INSERT INTO invitations (slug, guest_name, salutation, custom_greeting, guest_group, opened_count, created_at)
         VALUES (?, ?, ?, ?, ?, 0, UTC_TIMESTAMP(6))`, [slug, v.guestName, v.salutation, v.customGreeting, v.guestGroup]);
      return { id: res.insertId, slug };
    } catch (e) {
      if ((e as { code?: string }).code !== "ER_DUP_ENTRY") throw e; // slug collision: retry with a new suffix
    }
  }
  throw new Error("Could not generate a unique slug");
}

export async function listInvitations() {
  const [rows] = await db().query<RowDataPacket[]>(
    `SELECT i.id, i.slug, i.guest_name, i.salutation, i.custom_greeting, i.guest_group, i.opened_count, i.first_opened_at,
            r.attendance, r.guest_count, r.note
       FROM invitations i LEFT JOIN rsvps r ON r.invitation_id = i.id ORDER BY i.id`);
  return rows.map((r) => ({
    id: Number(r.id), slug: r.slug, guestName: r.guest_name, salutation: r.salutation, customGreeting: r.custom_greeting,
    guestGroup: r.guest_group as GuestGroup, openedCount: r.opened_count, firstOpenedAt: iso(r.first_opened_at),
    rsvp: r.attendance ? { attendance: r.attendance as Attendance, guestCount: r.guest_count, note: r.note } : null,
  }));
}

export async function listWishesByStatus(status: WishStatus) {
  const [rows] = await db().query<RowDataPacket[]>(
    `SELECT id, author_name, relationship_label, guest_group, message, status, pinned, created_at
       FROM wishes WHERE status = ? ORDER BY created_at DESC, id DESC LIMIT 200`, [status]);
  return rows.map((r) => ({ ...toWish(r), status: r.status as WishStatus }));
}

export async function moderateWish(id: number, v: { status?: WishStatus; pinned?: boolean }): Promise<boolean> {
  const sets: string[] = [];
  const args: (string | number)[] = [];
  if (v.status !== undefined) { sets.push("status = ?"); args.push(v.status); }
  if (v.pinned !== undefined) { sets.push("pinned = ?"); args.push(v.pinned ? 1 : 0); }
  if (!sets.length) return true;
  const [res] = await db().query<ResultSetHeader>(`UPDATE wishes SET ${sets.join(", ")} WHERE id = ?`, [...args, id]);
  return res.affectedRows > 0;
}

export async function deleteWish(id: number): Promise<boolean> {
  const [res] = await db().query<ResultSetHeader>("DELETE FROM wishes WHERE id = ?", [id]);
  return res.affectedRows > 0;
}

export async function dashboard() {
  const [[inv]] = await db().query<RowDataPacket[]>(
    "SELECT COUNT(*) AS total, COALESCE(SUM(opened_count > 0), 0) AS opened FROM invitations");
  const [[rs]] = await db().query<RowDataPacket[]>(
    `SELECT COALESCE(SUM(attendance = 'ATTENDING'), 0) AS attending, COALESCE(SUM(attendance = 'MAYBE'), 0) AS maybe,
            COALESCE(SUM(attendance = 'DECLINED'), 0) AS declined,
            COALESCE(SUM(CASE WHEN attendance = 'ATTENDING' THEN guest_count ELSE 0 END), 0) AS headcount FROM rsvps`);
  const [[w]] = await db().query<RowDataPacket[]>(
    `SELECT COALESCE(SUM(status = 'PENDING'), 0) AS pending, COALESCE(SUM(status = 'APPROVED'), 0) AS approved FROM wishes`);
  return {
    invitations: Number(inv.total), openedInvitations: Number(inv.opened),
    attending: Number(rs.attending), maybe: Number(rs.maybe), declined: Number(rs.declined),
    attendingHeadcount: Number(rs.headcount), wishesPending: Number(w.pending), wishesApproved: Number(w.approved),
  };
}
