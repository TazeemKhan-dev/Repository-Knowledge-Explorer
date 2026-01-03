type RepoMeta = {
  default_branch: string;
};

const GITHUB_API = "https://api.github.com";

function getHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  return headers;
}

/* --------------------------------------------------
   Fetch repo tree + default branch (cached)
-------------------------------------------------- */
export async function fetchRepoTree(owner: string, repo: string) {
  const headers = getHeaders();

  // 1️⃣ Fetch repo metadata (default branch)
  const repoRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}`, {
    headers,
    next: { revalidate: 3600 }, // cache 1 hour
  });

  if (!repoRes.ok) {
    const text = await repoRes.text();
    console.error("Repo metadata error:", text);
    throw new Error("Failed to fetch repo metadata");
  }

  const repoData: RepoMeta = await repoRes.json();
  const defaultBranch = repoData.default_branch;

  // 2️⃣ Fetch full tree (recursive)
  const treeRes = await fetch(
    `${GITHUB_API}/repos/${owner}/${repo}/git/trees/${defaultBranch}?recursive=1`,
    {
      headers,
      next: { revalidate: 3600 }, // cache 1 hour
    }
  );

  if (!treeRes.ok) {
    const text = await treeRes.text();
    console.error("Repo tree error:", text);
    throw new Error("Failed to fetch repo tree");
  }

  const treeData = await treeRes.json();

  return {
    tree: treeData.tree,
    defaultBranch,
  };
}

/* --------------------------------------------------
   Fetch raw markdown file (branch-safe)
-------------------------------------------------- */
export async function fetchMarkdownFile(
  owner: string,
  repo: string,
  branch: string,
  path: string
) {
  const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${path}`;

  const res = await fetch(rawUrl, {
    cache: "force-cache", // raw GitHub URLs are immutable
  });

  if (!res.ok) {
    throw new Error(
      `Failed to fetch markdown (${res.status}) : ${rawUrl}`
    );
  }

  return res.text();
}
