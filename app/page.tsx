"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Repo = {
  id: number;
  name: string;
  description: string | null;

  owner: {
    login: string;
  };
};

export default function HomePage() {
  const router = useRouter();

  const [username, setUsername] = useState("");

  const [repos, setRepos] = useState<Repo[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    const savedUsername = localStorage.getItem("rke_username");

    if (savedUsername) {
      setUsername(savedUsername);
    }
  }, []);

  async function handleSearch() {
    if (!username.trim()) return;

    try {
      setLoading(true);

      setError("");

      localStorage.setItem("rke_username", username);

      const res = await fetch(`/api/repos?username=${username}`);

      if (!res.ok) {
        throw new Error();
      }

      const data = await res.json();

      setRepos(data);
    } catch {
      setError("Failed to fetch repositories");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">
          Repository Knowledge Explorer
        </h1>

        <p className="opacity-70 mb-8">
          Explore markdown, text, and PDF files from GitHub repositories.
        </p>

        <div className="flex gap-2 mb-8">
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter GitHub username"
            className="border rounded px-4 py-2 w-full"
          />

          <button onClick={handleSearch} className="border rounded px-4 py-2">
            Search
          </button>
        </div>

        {loading && <p>Loading repositories...</p>}

        {error && <p>{error}</p>}

        <div className="space-y-3">
          {repos.map((repo) => (
            <button
              key={repo.id}
              onClick={() =>
                router.push(`/repo/${repo.owner.login}/${repo.name}`)
              }
              className="w-full border rounded-lg p-4 text-left hover:bg-gray-100 transition"
            >
              <h2 className="font-semibold text-lg">{repo.name}</h2>

              {repo.description && (
                <p className="text-sm opacity-70 mt-1">{repo.description}</p>
              )}
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
