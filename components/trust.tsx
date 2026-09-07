import { Rating } from "@/components/ui/rating";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/ui/avatar";

const AVATARS = [
  {
    src: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=96&h=96&dpr=2&q=80",
    alt: "Alex Johnson",
    fallback: "AJ",
  },
  {
    src: "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=96&h=96&dpr=2&q=80",
    alt: "Sarah Chen",
    fallback: "SC",
  },
  {
    src: "https://images.unsplash.com/photo-1584308972272-9e4e7685e80f?w=96&h=96&dpr=2&q=80",
    alt: "Michael Rodriguez",
    fallback: "MR",
  },
  {
    src: "https://images.unsplash.com/photo-1485893086445-ed75865251e0?w=96&h=96&dpr=2&q=80",
    alt: "Emma Wilson",
    fallback: "EW",
  },
] as const;

export default function Trust() {
  return (
    <div className="flex items-center gap-4">
      <AvatarGroup>
        {AVATARS.map((avatar) => (
          <Avatar
            key={avatar.fallback}
            className="size-10 border-2 border-background"
          >
            <AvatarImage src={avatar.src} alt={avatar.alt} />
            <AvatarFallback>{avatar.fallback}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>

      <div>
        <Rating rating={4.5} showValue />

        <p className="mt-0.5 text-[13px] font-medium text-muted-foreground">
          from 3,200+ verified member reviews
        </p>
      </div>
    </div>
  );
}
