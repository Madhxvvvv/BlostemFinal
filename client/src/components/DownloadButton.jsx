import { getPdfUrl } from "../api/generate";

export default function DownloadButton({ competitor }) {
  return (
    <a className="download-btn" href={getPdfUrl(competitor)} target="_blank" rel="noreferrer">
      ⬇ Download PDF
    </a>
  );
}