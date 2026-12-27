import { ATTENDANCES, GUEST_GROUPS, WISH_STATUSES, type Attendance, type GuestGroup, type WishStatus } from "./model";

export class ValidationError extends Error {}

function str(v: unknown, field: string, max: number, required: boolean): string | null {
  if (v === undefined || v === null || (typeof v === "string" && v.trim() === "")) {
    if (required) throw new ValidationError(`${field} là bắt buộc`);
    return null;
  }
  if (typeof v !== "string") throw new ValidationError(`${field} không hợp lệ`);
  const t = v.trim();
  if (t.length > max) throw new ValidationError(`${field} tối đa ${max} ký tự`);
  return t;
}

function oneOf<T extends string>(v: unknown, allowed: readonly T[], field: string): T {
  if (typeof v !== "string" || !allowed.includes(v as T)) throw new ValidationError(`${field} không hợp lệ`);
  return v as T;
}

export function parseRsvp(input: unknown): { attendance: Attendance; guestCount: number; note: string | null } {
  const o = (input ?? {}) as Record<string, unknown>;
  const guestCount = Number(o.guestCount);
  if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 5) throw new ValidationError("Số người phải từ 1 đến 5");
  return { attendance: oneOf(o.attendance, ATTENDANCES, "Phản hồi"), guestCount, note: str(o.note, "Ghi chú", 300, false) };
}

export function parseWish(input: unknown) {
  const o = (input ?? {}) as Record<string, unknown>;
  return {
    authorName: str(o.authorName, "Tên", 150, true)!,
    relationshipLabel: str(o.relationshipLabel, "Mối quan hệ", 80, false),
    guestGroup: o.guestGroup == null ? null : oneOf(o.guestGroup, GUEST_GROUPS, "Nhóm"),
    message: str(o.message, "Lời chúc", 1500, true)!,
    invitationSlug: str(o.invitationSlug, "Link mời", 120, false),
  };
}

export function parseNewInvitation(input: unknown) {
  const o = (input ?? {}) as Record<string, unknown>;
  return {
    guestName: str(o.guestName, "Tên khách", 150, true)!,
    salutation: str(o.salutation, "Xưng hô", 60, false),
    customGreeting: str(o.customGreeting, "Lời nhắn riêng", 500, false),
    guestGroup: o.guestGroup == null ? ("FRIENDS" as GuestGroup) : oneOf(o.guestGroup, GUEST_GROUPS, "Nhóm"),
  };
}

export function parseModeration(input: unknown): { status?: WishStatus; pinned?: boolean } {
  const o = (input ?? {}) as Record<string, unknown>;
  const out: { status?: WishStatus; pinned?: boolean } = {};
  if (o.status != null) out.status = oneOf(o.status, WISH_STATUSES, "Trạng thái");
  if (o.pinned != null) {
    if (typeof o.pinned !== "boolean") throw new ValidationError("Ghim không hợp lệ");
    out.pinned = o.pinned;
  }
  return out;
}
