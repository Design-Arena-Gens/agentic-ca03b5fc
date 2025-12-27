import { NextResponse } from "next/server";
import { z } from "zod";
import * as cheerio from "cheerio";
import { buildAgentResponse } from "@/lib/analysis";
import { SearchDigest } from "@/types/agent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

const bodySchema = z.object({
  query: z
    .string()
    .transform((value) => value.trim())
    .refine((value) => value.length > 0, "Query is required.")
    .refine((value) => value.length >= 3, "Use at least 3 characters.")
    .refine((value) => value.length <= 120, "Keep the request under 120 characters."),
});

const decodeDuckDuckGoLink = (url: string | undefined) => {
  if (!url) return "";
  try {
    if (url.startsWith("/l/?")) {
      const params = new URLSearchParams(url.split("?")[1]);
      const uddg = params.get("uddg");
      if (uddg) {
        return decodeURIComponent(uddg);
      }
    }
    return url;
  } catch {
    return url;
  }
};

const fetchWebResults = async (query: string): Promise<SearchDigest[]> => {
  const searchTerm = `${query} legitimacy review low investment`;
  const formData = new URLSearchParams();
  formData.append("q", searchTerm);
  formData.append("kl", "us-en");
  formData.append("df", "y"); // focus on the last year for freshness

  const response = await fetch("https://html.duckduckgo.com/html/", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent":
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36",
    },
    body: formData.toString(),
  });

  if (!response.ok) {
    throw new Error(`DuckDuckGo lookup failed: ${response.status}`);
  }

  const html = await response.text();
  const $ = cheerio.load(html);
  const results: SearchDigest[] = [];

  $(".result").each((_, element) => {
    const anchor = $(element).find("a.result__a");
    const title = anchor.text().trim();
    const href = decodeDuckDuckGoLink(anchor.attr("href"));
    const snippet = $(element).find(".result__snippet").text().trim();

    if (title && href && !href.startsWith("javascript")) {
      results.push({
        title,
        url: href,
        snippet: snippet || "No summary available, review manually.",
        source: "web",
      });
    }
  });

  return results.slice(0, 8);
};

type UnknownRecord = Record<string, unknown>;

const getRecord = (value: unknown): UnknownRecord | undefined =>
  typeof value === "object" && value !== null ? (value as UnknownRecord) : undefined;

const getString = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim().length > 0 ? value : undefined;

const getArray = (value: unknown): unknown[] | undefined => (Array.isArray(value) ? value : undefined);

const parseRunsText = (input?: unknown): string => {
  const runs = getArray(input);
  if (!runs) return "";
  return runs
    .map((run) => {
      const record = getRecord(run);
      const text = record?.text;
      return typeof text === "string" ? text : "";
    })
    .join("")
    .trim();
};

const parseViewCount = (node?: UnknownRecord): number | undefined => {
  if (!node) return undefined;
  const viewCountText = getRecord(node.viewCountText);
  const shortViewCountText = getRecord(node.shortViewCountText);

  const raw =
    getString(viewCountText?.simpleText) ??
    parseRunsText(viewCountText?.runs) ??
    getString(shortViewCountText?.simpleText) ??
    parseRunsText(shortViewCountText?.runs);

  if (!raw) return undefined;

  const normalized = raw.toLowerCase().replace(/views?/g, "").trim();
  const match = normalized.match(/([\d.,]+)\s*([km]?)?/);
  if (!match) return undefined;

  const base = parseFloat(match[1].replace(/,/g, ""));
  if (Number.isNaN(base)) return undefined;

  const suffix = match[2];
  if (suffix === "m") return Math.round(base * 1_000_000);
  if (suffix === "k") return Math.round(base * 1_000);
  return Math.round(base);
};

const extractVideos = (payload: UnknownRecord | undefined): SearchDigest[] => {
  const videos: SearchDigest[] = [];

  const walk = (node: unknown) => {
    if (node === undefined || node === null) return;

    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }

    const record = getRecord(node);
    if (!record) return;

    const videoRenderer = getRecord(record.videoRenderer);
    if (videoRenderer) {
      const titleContainer = getRecord(videoRenderer.title);
      const title = parseRunsText(titleContainer?.runs);
      const videoId = getString(videoRenderer.videoId) ?? "";
      const navigationEndpoint = getRecord(videoRenderer.navigationEndpoint);
      const commandMetadata = getRecord(navigationEndpoint?.commandMetadata);
      const webCommandMetadata = getRecord(commandMetadata?.webCommandMetadata);
      const urlPath = getString(webCommandMetadata?.url);
      const url = urlPath
        ? `https://www.youtube.com${urlPath}`
        : videoId
          ? `https://www.youtube.com/watch?v=${videoId}`
          : "";

      const detailedMetadataSnippets = getArray(videoRenderer.detailedMetadataSnippets);
      const detailedSnippet = getRecord(detailedMetadataSnippets?.[0]);
      const snippetText = getRecord(detailedSnippet?.snippetText);
      const descriptionSnippet = getRecord(videoRenderer.descriptionSnippet);
      const snippet =
        parseRunsText(snippetText?.runs ?? descriptionSnippet?.runs) || "Video insight available on watch.";

      const publishedTimeText = getRecord(videoRenderer.publishedTimeText);

      videos.push({
        title: title || "Untitled video",
        url,
        snippet,
        source: "youtube",
        views: parseViewCount(videoRenderer),
        publishedAt:
          getString(publishedTimeText?.simpleText) ??
          parseRunsText(publishedTimeText?.runs) ??
          undefined,
      });
      return;
    }

    Object.values(record).forEach(walk);
  };

  const contentsRecord = getRecord(payload?.["contents"]);
  const twoColumn = getRecord(contentsRecord?.["twoColumnSearchResultsRenderer"]);
  const primaryContents = getRecord(twoColumn?.["primaryContents"]);
  const sectionList = getRecord(primaryContents?.["sectionListRenderer"]);
  const initialNodes =
    getArray(sectionList?.["contents"]) ?? getArray(contentsRecord?.["contents"]) ?? [];

  walk(initialNodes);

  return videos.slice(0, 8);
};

const fetchYoutubeBreakdowns = async (query: string): Promise<SearchDigest[]> => {
  const searchTerm = `${query} business idea low investment roadmap`;
  const response = await fetch(
    `https://www.youtube.com/results?search_query=${encodeURIComponent(searchTerm)}&hl=en`,
    {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
    }
  );

  if (!response.ok) {
    throw new Error(`YouTube lookup failed: ${response.status}`);
  }

  const html = await response.text();
  const marker = "var ytInitialData = ";
  const start = html.indexOf(marker);
  if (start === -1) {
    return [];
  }
  const slice = html.slice(start + marker.length);
  const end = slice.indexOf(";</script>");
  if (end === -1) {
    return [];
  }

  const jsonPayload = slice.slice(0, end);

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonPayload);
  } catch {
    return [];
  }

  const parsedRecord = getRecord(parsed);
  return extractVideos(parsedRecord);
};

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const { query } = bodySchema.parse(json);

    const [videos, articles] = await Promise.allSettled([
      fetchYoutubeBreakdowns(query),
      fetchWebResults(query),
    ]);

    const safeVideos: SearchDigest[] = videos.status === "fulfilled" ? videos.value : [];
    const safeArticles: SearchDigest[] = articles.status === "fulfilled" ? articles.value : [];

    if (safeVideos.length === 0 && safeArticles.length === 0) {
      return NextResponse.json(
        {
          error:
            "No public signals were found for that idea. Try rephrasing it or starting with a broader topic.",
        },
        { status: 404 }
      );
    }

    const payload = buildAgentResponse({
      query,
      videos: safeVideos,
      articles: safeArticles,
    });

    return NextResponse.json(payload);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message ?? "Invalid request." }, { status: 400 });
    }

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? `Agent failed to research this opportunity: ${error.message}`
            : "Agent failed to research this opportunity.",
      },
      { status: 500 }
    );
  }
}
