import { SellCompletionForm } from "@/components/sell/SellCompletionForm";

export default async function SellCompletePage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const resolvedSearchParams = await searchParams;
  const sessionId =
    typeof resolvedSearchParams.session_id === "string"
      ? resolvedSearchParams.session_id
      : null;

  return <SellCompletionForm sessionId={sessionId} />;
}