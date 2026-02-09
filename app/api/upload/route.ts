import { Storage } from "@google-cloud/storage";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        // Parse Form Data
        const formData = await req.formData();
        const file = formData.get("file") as File | null;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        const bucketName = process.env.GCS_BUCKET_NAME;
        if (!bucketName) {
            return NextResponse.json({ error: "GCS_BUCKET_NAME is not set" }, { status: 500 });
        }

        const buffer = await file.arrayBuffer();

        // Check for explicit credentials
        const projectId = process.env.GCP_PROJECT_ID;
        const clientEmail = process.env.GCP_CLIENT_EMAIL;
        const privateKey = process.env.GCP_PRIVATE_KEY?.replace(/\\n/g, '\n');

        const storage = new Storage({
            projectId,
            credentials: (clientEmail && privateKey) ? {
                client_email: clientEmail,
                private_key: privateKey,
            } : undefined,
        });

        const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
        const bucket = storage.bucket(bucketName);
        const fileUpload = bucket.file(fileName);

        await fileUpload.save(Buffer.from(buffer), {
            contentType: file.type,
            metadata: {
                cacheControl: 'public, max-age=31536000',
            },
        });

        const publicUrl = `https://storage.googleapis.com/${bucketName}/${fileName}`;

        return NextResponse.json({ url: publicUrl });
    } catch (error) {
        console.error("Error uploading image:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
