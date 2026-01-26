type RepoMeta = {
  default_branch: string;
};

const GITHUB_API = "https://api.github.com";

/* ------------------------- helpers ------------------------- */

class BlockedError extends Error {
  reason: string;

  constructor(reason: string) {
    super("BLOCKED");
    this.reason = reason;
  }
}

/* -------------------------------------------------- */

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

const repoRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}`, {
  headers,
  next: {
    revalidate: 3600,
    tags: [`tree:${owner}/${repo}`],
  },
});


  if (!repoRes.ok) {
    throw new Error("FAILED_REPO_METADATA");
  }

  const repoData: RepoMeta = await repoRes.json();
  const defaultBranch = repoData.default_branch;

 const treeRes = await fetch(
  `${GITHUB_API}/repos/${owner}/${repo}/git/trees/${defaultBranch}?recursive=1`,
  {
    headers,
    next: {
      revalidate: 3600,
      tags: [`tree:${owner}/${repo}`],
    },
  },
);


  if (!treeRes.ok) {
    throw new Error("FAILED_REPO_TREE");
  }

  const treeData = await treeRes.json();

  return {
    tree: treeData.tree,
    defaultBranch,
  };
}

function getSessionId(): string {
  if (typeof window === "undefined") {
    throw new Error("getSessionId called on server");
  }

  let id = localStorage.getItem("dev-session-id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("dev-session-id", id);
  }
  return id;
}


/* --------------------------------------------------
   Fetch raw markdown file (BLOCK-AWARE)
-------------------------------------------------- */
export async function fetchMarkdownFile(
  owner: string,
  repo: string,
  branch: string,
  path: string,
  apiBase = "/api/markdown"
) {
  const url =
    `${apiBase}?owner=${owner}` +
    `&repo=${repo}` +
    `&branch=${branch}` +
    `&path=${encodeURIComponent(path)}`;

  const token =
  localStorage.getItem("dev-token") ??
  process.env.NEXT_PUBLIC_PUBLIC_TOKEN;

  const sessionId = getSessionId();

const res = await fetch(url, {
  headers: {
    ...(token ? { "x-dev-token": token } : {}),
    ...(sessionId ? { "x-session-id": sessionId } : {}),
  },
});



  // 🔐 BLOCKED RESPONSE (contract-locked)
  if (!res.ok) {
    let payload: any = null;

    try {
      payload = await res.json();
    } catch {
      // non-JSON error
    }

    if (payload?.blocked && payload?.reason) {
      throw new BlockedError(payload.reason);
    }

    throw new Error(`FAILED_MARKDOWN_FETCH:${res.status}`);

  }

  return res.text();
}

/* --------------------------------------------------
   Export error type for UI layer
-------------------------------------------------- */
export { BlockedError };
