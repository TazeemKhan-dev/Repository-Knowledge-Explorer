"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [url, setUrl] = useState("");
  const router = useRouter();

  function handleSubmit() {
    try {
      const urlObj = new URL(url.trim());
      const parts = urlObj.pathname.split("/").filter(Boolean);

      if (parts.length < 2) {
        alert("Invalid GitHub repo URL");
        return;
      }

      const owner = parts[0];
      const repo = parts[1].replace(".git", "");

      router.push(`/repo/${owner}/${repo}`);
    } catch {
      alert("Invalid GitHub URL");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-xl p-8 border rounded-lg">
        <h1 className="text-2xl font-bold mb-4 text-center">
          DSA Revision Navigator
        </h1>

        <input
          className="border p-2 w-full"
          placeholder="https://github.com/username/repo"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />

        <button
          onClick={handleSubmit}
          className="mt-4 w-full bg-black text-white py-2"
        >
          Scan Repository
        </button>
      </div>
    </main>
  );
}
