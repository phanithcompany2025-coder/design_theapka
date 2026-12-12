import React from "react";
import { redirect } from "next/navigation";
import LoginPortal from "@/components/LoginPortal";
import { getServerSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "ចូលប្រើប្រាស់ប្រព័ន្ធ · Secure Admin Login",
  description: "Royal Studio Pro Secure Authentication Portal",
};

interface Props {
  searchParams: Promise<{ next?: string }>;
}

export default async function LoginPage({ searchParams }: Props) {
  const session = await getServerSession();
  if (session) {
    redirect("/");
  }

  const sp = await searchParams;
  const nextPath = typeof sp?.next === "string" ? sp.next : "/";

  return <LoginPortal nextPath={nextPath} />;
}
