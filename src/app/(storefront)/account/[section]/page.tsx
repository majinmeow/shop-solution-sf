import { notFound } from "next/navigation";
import PlaceholderPage from "@/features/storefront/components/PlaceholderPage";
import RequireAuth from "@/features/storefront/components/RequireAuth";

const ACCOUNT_SECTIONS: Record<string, { title: string; message: string }> = {
  profile: {
    title: "My profile",
    message:
      "Customer profile management is owned by the CRM module and is not connected yet.",
  },
  orders: {
    title: "My orders",
    message:
      "Order tracking and history are owned by the Logistics module and are not connected yet.",
  },
  messages: {
    title: "Messages",
    message:
      "Customer messaging is owned by the CRM module and is not connected yet.",
  },
  invoices: {
    title: "Invoices",
    message:
      "Invoice history is owned by the Accounting module and is not connected yet.",
  },
  "reset-password": {
    title: "Reset password",
    message:
      "Password reset is owned by the Admin & Identity module and is not connected yet.",
  },
};

export default async function AccountSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const content = ACCOUNT_SECTIONS[section];
  if (!content) {
    notFound();
  }

  return (
    <RequireAuth>
      <PlaceholderPage title={content.title} message={content.message} />
    </RequireAuth>
  );
}
