import { NextRequest, NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { requireUser } from "@/lib/auth/permissions";
import { canAccessDepartment } from "@/lib/auth/permissions";

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const { user } = await requireUser();
    const body = (await request.json()) as HandleUploadBody & {
      departmentId?: string;
    };

    // Check department access if departmentId provided
    if (body.departmentId) {
      const hasAccess = await canAccessDepartment(body.departmentId);
      if (!hasAccess) {
        return NextResponse.json(
          { error: "Forbidden: cannot upload to this department" },
          { status: 403 }
        );
      }
    } else {
      // General uploads require super_admin
      if (user.role !== "super_admin") {
        return NextResponse.json(
          { error: "Forbidden: super_admin required for general uploads" },
          { status: 403 }
        );
      }
    }

    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        return {
          allowedContentTypes: [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "video/mp4",
            "video/quicktime",
          ],
          maximumSizeInBytes: 50 * 1024 * 1024, // 50 MB
          tokenPayload: JSON.stringify({
            userId: user.id,
            departmentId: body.departmentId || null,
          }),
        };
      },
      onUploadCompleted: async ({ blob }) => {
        console.log("Upload completed:", blob.url);
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    console.error("Upload token error:", error);
    return NextResponse.json(
      { error: "Failed to generate upload token" },
      { status: 500 }
    );
  }
}
