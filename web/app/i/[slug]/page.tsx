import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvitationPage } from "@/components/InvitationPage";
import { getInvitation } from "@/lib/data";
import { greeting } from "@/lib/model";
import { content } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const g = greeting(await getInvitation(slug));
  const title = g ? `Thiệp mời ${g.name} · Lễ tốt nghiệp ${content.shortName}` : `Thiệp mời tốt nghiệp · ${content.shortName}`;
  const description = `${g?.heading ?? "Thân mời bạn"} đến lễ tốt nghiệp của ${content.honoree} · 09/01/2027 · 11:00 · HCMUTE`;
  return {
    title, description,
    robots: { index: false },
    openGraph: { title, description, type: "website", images: content.images.og ? [content.images.og] : undefined },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const invitation = await getInvitation(slug);
  if (!invitation) notFound();
  return <InvitationPage invitation={invitation} />;
}
