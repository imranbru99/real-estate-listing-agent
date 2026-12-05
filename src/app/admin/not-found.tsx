import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div>
      <h1 className="font-display text-4xl">That desk record was not found.</h1>
      <Link className="mt-4 inline-block text-brand" href="/admin">Back to the overview</Link>
    </div>
  );
}
