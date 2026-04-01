import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { kycApiSchema } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const forwarded = req.headers.get("x-forwarded-for");
        const ip = forwarded ? forwarded.split(/, /)[0] : "unknown";

        if (!rateLimit(ip, "kyc_submit", 3, 60 * 60 * 1000)) { // 3 submissions per hour
            return NextResponse.json({ error: "Too many KYC submissions. Please try again later." }, { status: 429 });
        }

        const body = await req.json();
        const parsed = kycApiSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
        }

        const { kycFullName, kycType, kycDocumentNumber, kycFrontImage, kycBackImage, kycSelfieImage } = parsed.data;

        // Upload images to Cloudinary (parallelized to reduce submission time)
        const { uploadImage } = await import("@/lib/cloudinary");
        
        const [frontUrl, selfieUrl, backUrl] = await Promise.all([
            uploadImage(kycFrontImage, "kyc_documents"),
            uploadImage(kycSelfieImage, "kyc_selfies"),
            (kycType === "NID" || kycType === "DRIVING_LICENSE") && kycBackImage
                ? uploadImage(kycBackImage, "kyc_documents") 
                : Promise.resolve(null)
        ]);

        const updatedUser = await (prisma.user.update as any)({
            where: { id: session.userId },
            data: {
                kycStatus: "PENDING",
                kycFullName,
                kycType,
                kycDocumentNumber,
                kycFrontImage: frontUrl,
                kycBackImage: backUrl,
                kycSelfieImage: selfieUrl,
                kycSubmittedAt: new Date(),
                kycNotes: null,
            },
            select: {
                id: true,
                kycStatus: true,
            }
        });

        return NextResponse.json(updatedUser);
    } catch (error) {
        console.error("KYC submission error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
