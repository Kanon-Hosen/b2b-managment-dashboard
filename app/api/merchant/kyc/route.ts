import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
    try {
        const session = await getSession();

        if (!session || session.role !== "MERCHANT") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { kycFullName, kycType, kycDocumentNumber, kycFrontImage, kycBackImage, kycSelfieImage } = body;

        if (!kycFullName || !kycType || !kycDocumentNumber || !kycFrontImage || !kycSelfieImage) {
            return NextResponse.json({ error: "Missing required KYC fields" }, { status: 400 });
        }

        if ((kycType === "NID" || kycType === "DRIVING_LICENSE") && !kycBackImage) {
            return NextResponse.json({ error: `Back image is required for ${kycType}` }, { status: 400 });
        }

        // Upload images to Cloudinary (sequentially to avoid timeouts)
        const { uploadImage } = await import("@/lib/cloudinary");
        
        const frontUrl = await uploadImage(kycFrontImage, "kyc_documents");
        const selfieUrl = await uploadImage(kycSelfieImage, "kyc_selfies");
        const backUrl = (kycType === "NID" || kycType === "DRIVING_LICENSE")
            ? await uploadImage(kycBackImage, "kyc_documents") 
            : null;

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
        });

        return NextResponse.json(updatedUser);
    } catch (error) {
        console.error("KYC submission error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
