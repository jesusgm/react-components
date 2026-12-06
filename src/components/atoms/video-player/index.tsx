import "./styles.css";

export interface VideoPlayerProps {
  /** Embed URL (YouTube `/embed/…`, Vimeo player URL…) */
  src: string;
  /** Accessible title of the iframe */
  title?: string;
  className?: string;
}

function VideoPlayer({ src, title = "Video", className = "" }: VideoPlayerProps) {
  return (
    <div className={`ds-video ${className}`}>
      <iframe src={src} title={title} frameBorder="0" allowFullScreen></iframe>
    </div>
  );
}

export default VideoPlayer;
