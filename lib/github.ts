type RepoMeta = {
  default_branch: string;
};

const GITHUB_API = "https://api.github.com";

/* -------------------------------------------------- */
/* Client-side Memoization Cache                      */
/* -------------------------------------------------- */
const fileCache = new Map<string, Promise<string>>();

/* ------------------------- helpers ------------------------- */

function getHeaders(authToken?: string): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
  };

  const token = authToken ?? process.env.GITHUB_TOKEN;

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

/* --------------------------------------------------
   Fetch repo tree + default branch
-------------------------------------------------- */
export async function fetchRepoTree(
  owner: string,
  repo: string,
  authToken?: string
) {
  const headers = getHeaders(authToken);

  const repoRes = await fetch(
    `${GITHUB_API}/repos/${owner}/${repo}`,
    {
      headers,

      next: {
        revalidate: 3600,
        tags: [`tree:${owner}/${repo}`],
      },
    }
  );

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
    }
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

/* --------------------------------------------------
   Fetch raw file content (memoized)
-------------------------------------------------- */
export async function fetchFileContent(
  owner: string,
  repo: string,
  branch: string,
  path: string,
  apiBase = "/api/markdown",
  forceRefresh = false
) {
  const cacheKey =
    `${owner}:${repo}:${branch}:${path}`;

  // bypass cache if force refresh
  if (forceRefresh) {
    fileCache.delete(cacheKey);
  }

  // existing in-flight request
  if (fileCache.has(cacheKey)) {
    return fileCache.get(cacheKey)!;
  }

  const requestPromise = (async () => {
    const url =
      `${apiBase}?owner=${owner}` +
      `&repo=${repo}` +
      `&branch=${branch}` +
      `&path=${encodeURIComponent(path)}`;

    const res = await fetch(url);

    if (!res.ok) {
      fileCache.delete(cacheKey);

      throw new Error(
        `FAILED_FILE_FETCH:${res.status}`
      );
    }

    const text = await res.text();

    // auto-clear cache after 10s
    setTimeout(() => {
      fileCache.delete(cacheKey);
    }, 10000);

    return text;
  })();

  fileCache.set(cacheKey, requestPromise);

  return requestPromise;
}