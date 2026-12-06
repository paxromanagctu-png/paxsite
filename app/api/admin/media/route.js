import { NextResponse } from "next/server";
import { checkUpload, readUploadForm, TOO_LARGE } from "@/lib/uploadCheck";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import cloudinary from "@/lib/cloudinary";
import { logActivity } from "@/lib/activity";

// Media library for the page-text editor's photo picker.

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "ADMIN" ? session : null;
}

function folderOf(resource) {
  const folder = resource.asset_folder ?? resource.folder ?? "";
  return folder.replace(/^pax-romana-gctu\/?/, "") || "general";
}

// GET /api/admin/media?cursor=… → { images: [{ url, publicId, folder, name, width, height, createdAt }], nextCursor }
export async function GET(request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorized." }, { status: 403 });

  const cursor = new URL(request.url).searchParams.get("cursor");
  try {
    let query = cloudinary.search
      .expression("resource_type:image")
      .sort_by("created_at", "desc")
      .with_field("context")
      .max_results(200);
    if (cursor) query = query.next_cursor(cursor);
    const result = await query.execute();

    const images = result.resources.map((r) => ({
      url: r.secure_url,
      publicId: r.public_id,
      folder: folderOf(r),
      name: r.context?.custom?.caption || r.display_name || r.public_id.split("/").pop(),
      width: r.width,
      height: r.height,
      createdAt: r.created_at,
    }));
    return NextResponse.json({ images, nextCursor: result.next_cursor || null });
  } catch (err) {
    console.error("[media] list failed:", err);
    return NextResponse.json({ error: "Could not load the media library." }, { status: 502 });
  }
}

// POST multipart { file } → uploads to pax-romana-gctu/site and returns the new image.
export async function POST(request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });

  try {
    const formData = await readUploadForm(request);
    if (!formData) return NextResponse.json({ error: TOO_LARGE }, { status: 413 });
    const file = formData.get("file");
    const checked = await checkUpload(file, { allow: ["image"] });
    if (checked.error) return NextResponse.json({ error: checked.error }, { status: checked.status || 400 });
    const buffer = checked.buffer;
    const result = await cloudinary.uploader.upload(`data:${checked.mime};base64,${buffer.toString("base64")}`, {
      folder: "pax-romana-gctu/site",
      resource_type: "image",
      transformation: [{ width: 2400, crop: "limit" }],
    });

    await logActivity("UPDATED_MEDIA", `Uploaded image “${file.name || result.public_id}”`, session.user.id);
    return NextResponse.json({
      image: {
        url: result.secure_url,
        publicId: result.public_id,
        folder: "site",
        name: file.name || result.public_id.split("/").pop(),
        width: result.width,
        height: result.height,
        createdAt: result.created_at,
      },
    });
  } catch (err) {
    console.error("[media] upload failed:", err);
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }
}
