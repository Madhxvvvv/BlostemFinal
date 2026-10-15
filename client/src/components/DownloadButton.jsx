import { getPdfUrl } from "../api/generate";
import { IconDownload } from "./Icons";

export default function DownloadButton({ competitor }) {
  return (
    <a
      className="btn-secondary"
      href={getPdfUrl(competitor)}
      target="_blank"
      rel="noreferrer"
    >
      <IconDownload width={15} height={15} />
      Download PDF
    </a>
  );
}
