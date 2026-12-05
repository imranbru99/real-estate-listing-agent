import Link from "next/link";

export default function DeskNotFound() {
  return (
    <div>
      <h1 className="font-display text-4xl">That listing is not on your desk.</h1>
      <Link className="mt-4 inline-block text-brand" href="/my-listings">Back to my listings</Link>
    </div>
  );
}
