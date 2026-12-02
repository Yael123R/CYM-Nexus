"use client";

import SignInHeader from "@/components/others/auth/sign-in/header";
import { Link } from "@/i18n/navigation";
import { ChevronLeftIcon } from "@/icons";
import { useTranslations } from "next-intl";

import AdminLoginForm from "./form";

export default function AdminLogin() {
  const t = useTranslations("adminAuth.login");

  return (
    <div className="flex w-full flex-1 flex-col lg:w-1/2">
      <div className="mx-auto mb-5 w-full max-w-md sm:pt-10">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="rtl:rotate-180" />
          {t("back")}
        </Link>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <SignInHeader title={t("title")} description={t("description")} />
        <AdminLoginForm />
      </div>
    </div>
  );
}
