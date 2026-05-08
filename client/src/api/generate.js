import axios from "axios";

export async function generateBattlecard(competitor) {
  const { data } = await axios.post("/api/generate", { competitor });
  return data;
}

export function getPdfUrl(competitor) {
  return `/api/generate/pdf?competitor=${encodeURIComponent(competitor)}`;
}

export function getStreamUrl(competitor) {
  return `/api/generate/stream?competitor=${encodeURIComponent(competitor)}`;
}