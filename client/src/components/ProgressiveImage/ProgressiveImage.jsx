import { useEffect, useRef, useState } from "react";
import "./ProgressiveImage.css";

export default function ProgressiveImage({
  src,
  alt = "",
  className = "",
  imageClassName = "",
  onLoad,
  onError,
  ...imageProps
}) {
  const imageRef = useRef(null);
  const [loadedSource, setLoadedSource] = useState("");
  const [failedSource, setFailedSource] = useState("");
  const loaded = loadedSource === src;
  const failed = failedSource === src;

  useEffect(() => {
    if (imageRef.current?.complete && imageRef.current.naturalWidth > 0) {
      setLoadedSource(src);
    }
  }, [src]);

  const handleLoad = (event) => {
    setLoadedSource(src);
    setFailedSource("");
    onLoad?.(event);
  };

  const handleError = (event) => {
    setFailedSource(src);
    onError?.(event);
  };

  return (
    <span
      className={`progressive-image${loaded ? " is-loaded" : ""}${failed ? " is-failed" : ""}${className ? ` ${className}` : ""}`}
    >
      <span className="progressive-image__placeholder" aria-hidden="true" />
      <img
        {...imageProps}
        ref={imageRef}
        className={imageClassName}
        src={src}
        alt={alt}
        onLoad={handleLoad}
        onError={handleError}
      />
    </span>
  );
}
