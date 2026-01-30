import { NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export async function POST(req: Request) {
  // Handle CORS preflight
  const origin = req.headers.get('origin');
  const allowedOrigins = [
    'https://quota-frontend-vert.vercel.app',
    // Add other allowed origins if needed (e.g., localhost for development)
    ...(process.env.NODE_ENV === 'development' ? ['http://localhost:3000'] : [])
  ];

  try {
    const { fileName, fileType } = await req.json();

    if (!fileName || !fileType) {
      return new NextResponse(JSON.stringify({ error: "Missing file data" }), {
        status: 400,
        headers: {
          'Access-Control-Allow-Origin': origin || allowedOrigins[0],
          'Content-Type': 'application/json',
        }
      });
    }

    const key = `${Date.now()}-${fileName}`;

    const command = new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME!,
      Key: key,
      ContentType: fileType,
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });

    return new NextResponse(JSON.stringify({
      uploadUrl,
      fileUrl: `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`,
    }), {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': origin || allowedOrigins[0],
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json',
      }
    });
  } catch (err) {
    console.error("S3 presign error:", err);
    return new NextResponse(JSON.stringify({ error: "Failed to generate URL" }), {
      status: 500,
      headers: {
        'Access-Control-Allow-Origin': origin || allowedOrigins[0],
        'Content-Type': 'application/json',
      }
    });
  }
}

// Handle CORS preflight requests
export async function OPTIONS() {
  const allowedOrigins = [
    'https://quota-frontend-vert.vercel.app',
    ...(process.env.NODE_ENV === 'development' ? ['http://localhost:3000'] : [])
  ];

  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': allowedOrigins.join(', '),
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin', // Important for proper caching of CORS responses
    }
  });
}