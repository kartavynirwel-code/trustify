import { contact, types } from "@/lib/catalog";
import Finder from "./Finder";

export const metadata = { title: "Cover finder | Trustify" };
export default async function FinderPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  return (
    <section className="inner sunny finder-page">
      <div className="wrap">
        <Finder initial={types.find((t) => t === type)} contact={contact()} />
      </div>
    </section>
  );
}
