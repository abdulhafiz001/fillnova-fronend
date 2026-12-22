import Image from "next/image";
import { cn } from "cn";

export function BrandMark({
  variant = "icon",
  className,
}: {
  variant?: "icon" | "lockup";
  className?: string;
}) {
  if (variant === "lockup") {
    return (
      <span className={cn("inline-flex rounded-3xl bg-white p-4 shadow-sm", className)}>
        <Image
          src="/images/fillnova-logo.png"
          alt="Fillnova"
          width={280}
          height={280}
          priority
          className="h-auto w-44"
        />
      </span>
    );
  }

  return (
    <Image
      src="/images/fillnova-icon.png"
      alt="Fillnova"
      width={36}
      height={36}
      className={cn("size-9 rounded-xl object-cover", className)}
    />
  );
}
