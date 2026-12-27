export type GuestGroup = "FAMILY" | "FRIENDS" | "COLLEAGUES" | "MENTORS" | "OTHER";
export type Attendance = "ATTENDING" | "MAYBE" | "DECLINED";

export interface Rsvp { attendance: Attendance; guestCount: number; note: string | null }
export interface Invitation {
  slug: string; guestName: string; salutation: string | null;
  customGreeting: string | null; guestGroup: GuestGroup; rsvp: Rsvp | null;
}
export interface Wish {
  id: number; authorName: string; relationshipLabel: string | null;
  guestGroup: GuestGroup; message: string; pinned: boolean; createdAt: string;
}
export interface WishPage { content: Wish[]; last: boolean }

export const GUEST_GROUPS: GuestGroup[] = ["FAMILY", "FRIENDS", "COLLEAGUES", "MENTORS", "OTHER"];
export const ATTENDANCES: Attendance[] = ["ATTENDING", "MAYBE", "DECLINED"];
export type WishStatus = "PENDING" | "APPROVED" | "HIDDEN";
export const WISH_STATUSES: WishStatus[] = ["PENDING", "APPROVED", "HIDDEN"];

export const GROUP_LABEL: Record<GuestGroup, string> = {
  FAMILY: "Gia đình", FRIENDS: "Bạn bè", COLLEAGUES: "Đồng nghiệp", MENTORS: "Thầy cô", OTHER: "Khác",
};

/** heading: short "Thân mời anh Khoa"; custom: the host's personal note for this guest (may be long). */
export function greeting(inv: Invitation | null): { heading: string; name: string; custom: string | null } | null {
  if (!inv) return null;
  const name = [inv.salutation, inv.guestName].filter(Boolean).join(" ");
  const verb = inv.guestGroup === "MENTORS" ? "Trân trọng kính mời" : "Thân mời";
  return { heading: `${verb} ${name}`, name, custom: inv.customGreeting?.trim() || null };
}
