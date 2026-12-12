import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import defaultWeddings from "@/config/weddings.json";
import { requireAdminSession } from "@/lib/auth";

const weddingsFilePath = path.join(process.cwd(), "src", "config", "weddings.json");
const activeWeddingFilePath = path.join(process.cwd(), "src", "config", "wedding-data.json");

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");

    let weddings = defaultWeddings;
    if (fs.existsSync(weddingsFilePath)) {
      const data = fs.readFileSync(weddingsFilePath, "utf8");
      weddings = JSON.parse(data);
    }

    if (slug) {
      const found = weddings.find((w: any) => w.slug === slug || w.id === slug);
      if (found) {
        return NextResponse.json(found, {
          headers: { "Cache-Control": "no-store, max-age=0" },
        });
      }
      return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
    }

    return NextResponse.json(weddings, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (error) {
    return NextResponse.json(defaultWeddings);
  }
}

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const { action, wedding, slug, setActive } = body;

    let weddings: any[] = defaultWeddings;
    if (fs.existsSync(weddingsFilePath)) {
      weddings = JSON.parse(fs.readFileSync(weddingsFilePath, "utf8"));
    }

    if (action === "create") {
      const newWedding = {
        id: "w-" + Date.now(),
        slug: slug || "wedding-" + Date.now(),
        title: wedding?.title || "ពិធីអាពាហ៍ពិពាហ៍ថ្មី",
        active: !!setActive,
        createdAt: new Date().toISOString(),
        data: wedding?.data || wedding,
      };

      if (setActive) {
        weddings = weddings.map((w) => ({ ...w, active: false }));
        // also sync active to wedding-data.json
        fs.writeFileSync(activeWeddingFilePath, JSON.stringify(newWedding.data, null, 2), "utf8");
      }

      weddings.unshift(newWedding);
      fs.writeFileSync(weddingsFilePath, JSON.stringify(weddings, null, 2), "utf8");
      return NextResponse.json({ success: true, wedding: newWedding, weddings });
    }

    if (action === "set_active") {
      weddings = weddings.map((w) => {
        const isMatch = w.id === body.id || w.slug === body.slug;
        return { ...w, active: isMatch };
      });
      const activeWedding = weddings.find((w) => w.active);
      if (activeWedding && activeWedding.data) {
        fs.writeFileSync(activeWeddingFilePath, JSON.stringify(activeWedding.data, null, 2), "utf8");
      }
      fs.writeFileSync(weddingsFilePath, JSON.stringify(weddings, null, 2), "utf8");
      return NextResponse.json({ success: true, weddings });
    }

    if (action === "update") {
      weddings = weddings.map((w) => {
        if (w.id === body.id || w.slug === body.slug) {
          const updated = {
            ...w,
            title: body.title || w.title,
            slug: body.newSlug || w.slug,
            data: body.data || w.data,
          };
          if (w.active) {
            fs.writeFileSync(activeWeddingFilePath, JSON.stringify(updated.data, null, 2), "utf8");
          }
          return updated;
        }
        return w;
      });
      fs.writeFileSync(weddingsFilePath, JSON.stringify(weddings, null, 2), "utf8");
      return NextResponse.json({ success: true, weddings });
    }

    if (action === "delete") {
      weddings = weddings.filter((w) => w.id !== body.id && w.slug !== body.slug);
      fs.writeFileSync(weddingsFilePath, JSON.stringify(weddings, null, 2), "utf8");
      return NextResponse.json({ success: true, weddings });
    }

    // Default save all
    if (Array.isArray(body)) {
      fs.writeFileSync(weddingsFilePath, JSON.stringify(body, null, 2), "utf8");
      return NextResponse.json({ success: true, weddings: body });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to handle weddings request" },
      { status: 500 }
    );
  }
}
