type Page = {
  id?: number;
  title: string;
  path: string;
};

type Topic = {
  id: number;
  title: string;
  files: Page[];
};

export function buildIndex(tree: any[]) {
  const topics: Record<string, Topic> = {};

  for (const item of tree) {
    if (item.type !== "blob") continue;
    if (!item.path.endsWith(".md")) continue;

    const parts = item.path.split("/");
    if (parts.length < 2) continue;

    const folder = parts[0];
    const fileName = parts.at(-1)!;

    const folderMatch = folder.match(/^(\d+)-(.+)/);
    if (!folderMatch) continue;

    const topicId = Number(folderMatch[1]);
    const topicTitle = folderMatch[2].replace(/-/g, " ");

    if (!topics[folder]) {
      topics[folder] = {
        id: topicId,
        title: topicTitle,
        files: [],
      };
    }

    const numMatch = fileName.match(/^(\d+)-(.+)\.md$/);

    if (numMatch) {
      topics[folder].files.push({
        id: Number(numMatch[1]),
        title: numMatch[2].replace(/-/g, " "),
        path: item.path,
      });
    } else {
      topics[folder].files.push({
        title: fileName.replace(".md", "").replace(/-/g, " "),
        path: item.path,
      });
    }
  }

  Object.values(topics).forEach((topic) => {
    topic.files.sort((a, b) => {
      if (a.id === undefined && b.id === undefined) {
        return a.title.localeCompare(b.title);
      }
      if (a.id === undefined) return -1;
      if (b.id === undefined) return 1;
      return a.id - b.id;
    });
  });

  return topics;
}
