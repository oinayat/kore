"use client";

import { ListIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import type { CurriculumNode } from "../types";
import { CurriculumList } from "./curriculum-list";

type CurriculumDrawerProps = {
  items: CurriculumNode[];
  activeDayId?: string | null;
  programmeTitle: string;
};

/**
 * Mobile "Contents" drawer. A Sheet (managed by @base-ui/dialog) mirroring the
 * desktop sidebar; hidden on large screens where the sidebar takes over.
 */
export function CurriculumDrawer({
  items,
  activeDayId,
  programmeTitle,
}: CurriculumDrawerProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            size="default"
            className="lg:hidden"
            aria-label="Open programme contents"
          />
        }
      >
        <ListIcon className="size-4" />
        <span>Contents</span>
      </SheetTrigger>

      <SheetContent side="right" className="w-[85vw]">
        <SheetHeader>
          <SheetTitle>{programmeTitle}</SheetTitle>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-4">
          <CurriculumList items={items} activeDayId={activeDayId} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
