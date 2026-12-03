/* eslint-disable @next/next/no-img-element */
import { PLACEHOLDER_IMG, cn } from "@/lib/utils";

type Props = React.ImgHTMLAttributes<HTMLImageElement> & { src?: string | null };

/** Lightweight image with placeholder fallback and lazy loading. */
export function Img({ src, alt = "", className, loading = "lazy", ...rest }: Props) {
  return (
    <img
      src={src || PLACEHOLDER_IMG}
      alt={alt}
      loading={loading}
      decoding="async"
      className={cn("select-none", className)}
      {...rest}
    />
  );
}
