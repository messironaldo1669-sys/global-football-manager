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
  }
];

for (const endpoint of endpoints) {
  try {
    const response = await fetch(endpoint.url, {
      headers: {
        "user-agent": "GlobalFootballManager/1.0 (open-data source check)",
        accept: "application/vnd.github+json, application/json"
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
