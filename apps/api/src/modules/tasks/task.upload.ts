import multer from 'multer';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { ValidationError } from '../../shared/errors';

const s3 = new S3Client({ region: process.env.AWS_REGION });

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/gif', 'application/pdf']);
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const upload = multer({
  storage: multer.memoryStorage(), // buffer in memory, upload to S3 ourselves
  limits: { fileSize: MAX_SIZE_BYTES, files: 5 },
});

export async function uploadToS3(taskId: string, file: Express.Multer.File) {
  // Validate MIME type (simple check — for production use file-type package)
  const contentType = file.mimetype;
  if (!ALLOWED_TYPES.has(contentType)) {
    throw new ValidationError(`File type ${contentType} not allowed`);
  }

  const s3Key = `tasks/${taskId}/${Date.now()}-${file.originalname}`;
  await s3.send(new PutObjectCommand({
    Bucket: process.env.S3_BUCKET!,
    Key:    s3Key,
    Body:   file.buffer,
    ContentType: contentType,
    ServerSideEncryption: 'AES256',
  }));

  return { s3Key, filename: file.originalname, contentType, sizeBytes: file.size };
}

// Generate time-limited pre-signed URL — browser downloads directly from S3
export async function getDownloadUrl(s3Key: string): Promise<string> {
  return getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: process.env.S3_BUCKET!, Key: s3Key }),
    { expiresIn: 900 }, // 15 minutes
  );
}
