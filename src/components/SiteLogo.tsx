import Image from "next/image";

export default function SiteLogo({
  width,
  height,
  className,
}: {
  width: number;
  height: number;
  className?: string;
}) {
  return (
    <Image
      src="/hma.jpg"
      alt="Halifax Malayali Association logo"
      width={width}
      height={height}
      className={className}
    />
  );
}
