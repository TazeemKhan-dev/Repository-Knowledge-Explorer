import { redirect } from "next/navigation";
import { fetchRepoTree } from "@/lib/github";
import { buildIndex } from "@/lib/indexer";

type PageProps = {
  params: Promise<{
    owner: string;
    repo: string;
  }>;
};

export default async function FileIndexPage({ params }: PageProps) {
  const { owner, repo } = await params;

  const data = await fetchRepoTree(owner, repo);
  const index = buildIndex(data.tree);

  const topics = Object.values(index).sort((a: any, b: any) => a.id - b.id);

  if (!topics.length || !topics[0].files.length) {
    redirect(`/repo/${owner}/${repo}`);
  }

  const firstFile = topics[0].files[0];

  redirect(
    `/repo/${owner}/${repo}/file/${firstFile.path
      .split("/")
      .map(encodeURIComponent)
      .join("/")}`
  );
}
