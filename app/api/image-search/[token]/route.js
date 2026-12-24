import connectDB from "@/app/lib/mongodb";
import TemporaryImage from "@/app/models/TemporaryImage";

export async function GET(_request, { params }) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{32}$/.test(token)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    await connectDB();
    const image = await TemporaryImage.findOne({
      token,
      expiresAt: { $gt: new Date() },
    }).select("contentType data").lean();
    if (!image) return new Response("Not found", { status: 404 });

    return new Response(new Uint8Array(image.data), {
      headers: {
        "Content-Type": image.contentType,
        "Content-Length": String(image.data.length),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Failed to serve temporary image:", error);
    return new Response("Image unavailable", { status: 503 });
  }
}
