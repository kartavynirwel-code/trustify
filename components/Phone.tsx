import { PhoneCall } from "lucide-react";
import { contact } from "@/lib/catalog";
export default function Phone() {
  const phone = contact().split("/").pop();
  if (!phone) return null;
  return (
    <a
      className="inline-flex items-center gap-2 font-semibold"
      href={"tel:+" + phone}
    >
      <PhoneCall size={17} />
      +91 {phone.slice(2, 7)} {phone.slice(7)}
    </a>
  );
}
