import { redirect } from "next/navigation";

export default function HomePage() {
  redirect(
    encodeURI(
      "/repo/TazeemKhan-dev/DSA-Notes/file/01-Patterns/1-Pattern 11 — Alternating 1-0 Triangle.md"
    )
  );
}
