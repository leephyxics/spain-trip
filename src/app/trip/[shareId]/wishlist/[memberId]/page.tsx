import { MemberWishlistPlaceholder } from "@/components/members/MemberWishlistPlaceholder";

// Next.js 16: `params` is always async now.
export default async function MemberWishlistPage(props: {
  params: Promise<{ shareId: string; memberId: string }>;
}) {
  const { memberId } = await props.params;
  return <MemberWishlistPlaceholder memberId={memberId} />;
}
