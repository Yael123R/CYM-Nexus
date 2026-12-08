"use client";

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { ChevronDownIcon, LogOutIcon } from "@/icons";
import { signOutAction } from "@/lib/auth-actions";
import { cn, getInitials } from "@/utils";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";

interface UserDropdownProps {
  userName: string;
  userEmail: string;
}

export default function UserDropdown({
  userName,
  userEmail,
}: UserDropdownProps) {
  const t = useTranslations("userDropdown");
  const [isOpen, setIsOpen] = useState(false);
  const [isSigningOut, startSignOut] = useTransition();

  const handleSignOut = () => {
    setIsOpen(false);

    startSignOut(async () => {
      await signOutAction();
    });
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger className="dropdown-toggle flex items-center text-gray-700 dark:text-gray-400">
        <Avatar size="default" className="me-3">
          <AvatarFallback>{getInitials(userName)}</AvatarFallback>
        </Avatar>

        <span className="me-1 hidden max-w-40 truncate text-sm font-medium sm:block">
          {userName}
        </span>

        <ChevronDownIcon
          className={cn(
            "size-5 text-gray-500 duration-200 dark:text-gray-400",
            isOpen ? "rotate-180" : "rotate-0",
          )}
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={12} className="w-65 p-3">
        <div className="px-3 py-2">
          <span className="block truncate text-sm font-medium text-gray-700 dark:text-gray-400">
            {userName}
          </span>
          <span className="mt-0.5 block truncate text-xs text-gray-500 dark:text-gray-400">
            {userEmail}
          </span>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          disabled={isSigningOut}
          onClick={handleSignOut}
        >
          <LogOutIcon />
          {isSigningOut ? t("signingOut") : t("signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
