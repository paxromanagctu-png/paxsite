import { NextResponse } from "next/server";
import { checkUpload, readUploadForm, TOO_LARGE } from "@/lib/uploadCheck";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import cloudinary from "@/lib/cloudinary";
import { logActivity } from "@/lib/activity";

// Generic admin-only image upload — executive photos, history photos, or
// anything else that isn't the public gallery (which has its own route).
export async function POST(request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  try {
    const formData = await readUploadForm(request);
    if (!formData) return NextResponse.json({ error: TOO_LARGE }, { status: 413 });
    const file = formData.get("file");
    // Folder names are limited to simple words so nothing can be written elsewhere in Cloudinary.
    const folder = String(formData.get("folder") || "misc").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 30) || "misc";

    const checked = await checkUpload(file, { allow: ["image"] });
    if (checked.error) return NextResponse.json({ error: checked.error }, { status: checked.status || 400 });
    const base64 = `data:${checked.mime};base64,${checked.buffer.toString("base64")}`;

    const result = await cloudinary.uploader.upload(base64, {
      folder: `pax-romana-gctu/${folder}`,
      transformation: [{ width: 1000, crop: "limit" }],
      fetch_format: "auto",
      quality: "auto",
    });

    await logActivity("UPDATED_MEDIA", `Uploaded image “${file.name || result.public_id}” to ${folder}`, session.user.id);
    return NextResponse.json({ url: result.secure_url, publicId: result.public_id });
  } catch (err) {
    console.error("Admin upload failed:", err);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
