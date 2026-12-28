const clubLookupQuery = `SELECT ?club ?clubLabel WHERE {
  VALUES ?clubLabel { "Galatasaray S.K."@en }
  ?club rdfs:label ?clubLabel.
  ?club wdt:P31/wdt:P279* wd:Q476028.
} LIMIT 20`;
const seasonSearchQuery = 'intitle:"2026–27" intitle:season';
const playerLookupQuery = `SELECT ?club ?clubLabel ?player ?playerLabel ?start ?end WHERE {
  ?club rdfs:label "Galatasaray"@en.
  ?player p:P54 ?statement.
  ?statement ps:P54 ?club.
  OPTIONAL { ?statement pq:P580 ?start. }
  OPTIONAL { ?statement pq:P582 ?end. }
  ?player rdfs:label ?playerLabel. FILTER(lang(?playerLabel) = "en")
  FILTER(!BOUND(?end) || ?end >= "2026-07-01"^^xsd:date)
} LIMIT 100`;

const endpoints = [
  {
    label: "OpenFootballBase public manifest",
    url: "https://florentfougeres.github.io/OpenFootballBase/data/manifest.json",
    kind: "manifest"
  },
  {
    label: "OpenFootballBase latest data release",
    url: "https://api.github.com/repos/florentfougeres/OpenFootballBase-Data/releases/latest",
    kind: "release"
  },
  {
    label: "Wikidata SPARQL public endpoint",
    url: `https://query.wikidata.org/sparql?query=${encodeURIComponent(clubLookupQuery)}&format=json`,
    kind: "wikidata"
  },
  {
    label: "Wikidata Galatasaray player statements",
    url: `https://query.wikidata.org/sparql?query=${encodeURIComponent(playerLookupQuery)}&format=json`,
    kind: "wikidata"
  },
  {
    label: "Wikipedia 2026/27 Galatasaray season page",
    url: "https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=ids%7Ccontent&rvslots=main&titles=2026%E2%80%9327%20Galatasaray%20S.K.%20season&format=json&formatversion=2",
    kind: "wikipedia"
  },
  {
    label: "Wikipedia 2026/27 Arsenal season page",
    url: "https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=ids%7Ccontent&rvslots=main&titles=2026%E2%80%9327%20Arsenal%20F.C.%20season&format=json&formatversion=2",
    kind: "wikipedia"
  },
  {
    label: "Wikipedia 2026/27 Manchester City season page",
    url: "https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=ids%7Ccontent&rvslots=main&titles=2026%E2%80%9327%20Manchester%20City%20F.C.%20season&format=json&formatversion=2",
    kind: "wikipedia"
  },
  {
    label: "Wikipedia 2026/27 season page index",
    url: `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(seasonSearchQuery)}&srnamespace=0&srlimit=500&format=json`,
    kind: "wikipediaSearch"
  }
];

for (const endpoint of endpoints) {
  try {
    const response = await fetch(endpoint.url, {
      headers: {
        "user-agent": "GlobalFootballManager/1.0 (open-data source check)",
        accept: endpoint.kind === "wikidata" ? "application/sparql-results+json" : "application/vnd.github+json, application/json"
      },
      signal: AbortSignal.timeout(15000)
    });
    const body = await response.text();
    const result = {
      source: endpoint.label,
      status: response.status,
      ok: response.ok,
      contentType: response.headers.get("content-type")
    };
    if (response.ok) {
      try {
        const data = JSON.parse(body);
        if (endpoint.kind === "manifest") {
          result.schemaVersion = data.schema_version ?? data.schemaVersion ?? null;
          result.fileCount = Array.isArray(data.files) ? data.files.length : Object.keys(data.files ?? {}).length;
          result.manifestKeys = Object.keys(data);
        } else if (endpoint.kind === "wikipediaSearch") {
          result.totalHits = data.query?.searchinfo?.totalhits ?? null;
          result.titles = (data.query?.search ?? []).slice(0, 100).map(page => page.title);
        } else if (endpoint.kind === "wikipedia") {
          const page = data.query?.pages?.[0];
          const revision = page?.revisions?.[0];
          result.pageId = page?.pageid ?? null;
          result.pageTitle = page?.title ?? null;
          result.revisionId = revision?.revid ?? null;
          const wikitext = revision?.slots?.main?.content ?? "";
          result.sectionHeadings = [...wikitext.matchAll(/^={2,4}[^\\n]*?(?:squad|players|team)[^\\n]*?=+$/gim)].map(match => match[0]);
          const squadIndex = wikitext.search(/^={2,4}[^\\n]*?(?:squad|players|team)[^\\n]*?=+$/im);
          result.squadSectionPreview = squadIndex >= 0 ? wikitext.slice(squadIndex, squadIndex + 6500) : wikitext.slice(-3000);
        } else if (endpoint.kind === "wikidata") {
          result.bindingCount = data.results?.bindings?.length ?? 0;
          result.sample = (data.results?.bindings ?? []).slice(0, 5);
        } else {
          result.tag = data.tag_name ?? null;
          result.releaseName = data.name ?? null;
          result.assets = (data.assets ?? []).map(asset => ({
            name: asset.name,
            size: asset.size,
            downloadUrl: asset.browser_download_url
          }));
        }
      } catch {
        result.preview = body.slice(0, 500);
      }
    } else {
      result.detail = body.slice(0, 300);
    }
    console.log(JSON.stringify(result));
  } catch (error) {
    console.log(JSON.stringify({
      source: endpoint.label,
      ok: false,
      error: String(error)
    }));
  }
}
