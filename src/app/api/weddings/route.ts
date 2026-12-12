import { NextResponse } from "next/server";
import defaultWeddings from "@/config/weddings.json";
import { requireAdminSession } from "@/lib/auth";
import { atomicWriteJson, getWritableDataPath, normalizeSlug, readJsonData, sanitizeText } from "@/lib/storage";

const weddingsFilePath = getWritableDataPath("weddings.json");
const activeWeddingFilePath = getWritableDataPath("wedding-data.json");

function readWeddings(): any[] {
  const parsed = readJsonData<any[]>("weddings.json", defaultWeddings as any[]);
  return Array.isArray(parsed) ? parsed : (defaultWeddings as any[]);
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = sanitizeText(searchParams.get("slug"), 80);

    // Listing ALL weddings is a private admin read
    if (!slug) {
      const session = await requireAdminSession();
      if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      return NextResponse.json(readWeddings(), {
        headers: { "Cache-Control": "no-store, max-age=0" },
      });
    }

    const weddings = readWeddings();
    const found = weddings.find((w: any) => w.slug === slug || w.id === slug);
    if (found) {
      return NextResponse.json(found, {
        headers: { "Cache-Control": "no-store, max-age=0" },
      });
    }
    return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "Failed to load weddings" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const { action, wedding, slug, setActive } = body || {};

    let weddings = readWeddings();

    if (action === "create") {
      const data = wedding?.data || wedding;
      const groomKm = sanitizeText(data?.couple?.groom?.km, 120);
      const brideKm = sanitizeText(data?.couple?.bride?.km, 120);
      if (!groomKm || !brideKm) {
        return NextResponse.json(
          { success: false, error: "សូមបញ្ចូលឈ្មោះកូនកំលោះ និងកូនក្រមុំ (Groom & Bride Khmer names required)" },
          { status: 400 }
        );
      }

      const cleanSlug = normalizeSlug(slug) || `wedding-${Date.now().toString().slice(-6)}`;
      if (weddings.some((w) => w.slug === cleanSlug)) {
        return NextResponse.json(
          { success: false, error: `តំណភ្ជាប់ /invite/${cleanSlug} មានរួចហើយ (Slug already exists)` },
          { status: 409 }
        );
      }

      const newWedding = {
        id: "w-" + Date.now(),
        slug: cleanSlug,
        title: sanitizeText(wedding?.title, 180) || `អាពាហ៍ពិពាហ៍ ${groomKm} & ${brideKm}`,
        active: Boolean(setActive) || weddings.length === 0,
        createdAt: new Date().toISOString(),
        data,
      };

      if (newWedding.active) {
        weddings = weddings.map((w) => ({ ...w, active: false }));
        atomicWriteJson(activeWeddingFilePath, newWedding.data);
      }

      weddings.unshift(newWedding);
      atomicWriteJson(weddingsFilePath, weddings);
      return NextResponse.json({ success: true, wedding: newWedding, weddings }, { status: 201 });
    }

    if (action === "set_active") {
      const targetExists = weddings.some((w) => w.id === body.id || w.slug === body.slug);
      if (!targetExists) {
        return NextResponse.json({ success: false, error: "Wedding not found" }, { status: 404 });
      }
      weddings = weddings.map((w) => ({
        ...w,
        active: w.id === body.id || w.slug === body.slug,
      }));
      const activeWedding = weddings.find((w) => w.active);
      if (activeWedding?.data) {
        atomicWriteJson(activeWeddingFilePath, activeWedding.data);
      }
      atomicWriteJson(weddingsFilePath, weddings);
      return NextResponse.json({ success: true, weddings });
    }

    if (action === "update") {
      const targetIdx = weddings.findIndex((w) => w.id === body.id || w.slug === body.slug);
      if (targetIdx === -1) {
        return NextResponse.json({ success: false, error: "Wedding not found" }, { status: 404 });
      }

      const existing = weddings[targetIdx];
      const nextData = body.data || existing.data;
      const groomKm = sanitizeText(nextData?.couple?.groom?.km, 120);
      const brideKm = sanitizeText(nextData?.couple?.bride?.km, 120);
      if (!groomKm || !brideKm) {
        return NextResponse.json(
          { success: false, error: "ឈ្មោះកូនកំលោះ និងកូនក្រមុំមិនអាចទទេបានទេ (Groom & Bride names required)" },
          { status: 400 }
        );
      }

      let finalSlug = existing.slug;
      if (body.newSlug) {
        const normalized = normalizeSlug(body.newSlug);
        if (!normalized) {
          return NextResponse.json({ success: false, error: "Invalid URL slug" }, { status: 400 });
        }
        if (weddings.some((w, idx) => idx !== targetIdx && w.slug === normalized)) {
          return NextResponse.json({ success: false, error: "Slug already in use" }, { status: 409 });
        }
        finalSlug = normalized;
      }

      const updated = {
        ...existing,
        title: sanitizeText(body.title, 180) || existing.title,
        slug: finalSlug,
        data: nextData,
      };
      weddings[targetIdx] = updated;

      if (updated.active) {
        atomicWriteJson(activeWeddingFilePath, updated.data);
      }
      atomicWriteJson(weddingsFilePath, weddings);
      return NextResponse.json({ success: true, wedding: updated, weddings });
    }

    if (action === "delete") {
      const target = weddings.find((w) => w.id === body.id || w.slug === body.slug);
      if (!target) {
        return NextResponse.json({ success: false, error: "Wedding not found" }, { status: 404 });
      }
      if (weddings.length <= 1) {
        return NextResponse.json(
          { success: false, error: "មិនអាចលុបធៀបការចុងក្រោយក្នុងប្រព័ន្ធបានទេ (Cannot delete the last wedding)" },
          { status: 400 }
        );
      }
      weddings = weddings.filter((w) => w.id !== target.id);
      if (target.active && weddings.length > 0) {
        weddings[0] = { ...weddings[0], active: true };
        atomicWriteJson(activeWeddingFilePath, weddings[0].data);
      }
      atomicWriteJson(weddingsFilePath, weddings);
      return NextResponse.json({ success: true, deletedSlug: target.slug, weddings });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to handle weddings request" },
      { status: 500 }
    );
  }
}
