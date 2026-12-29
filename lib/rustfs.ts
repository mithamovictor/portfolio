import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// RUSTFS_S3_ENDPOINT is the S3 API endpoint used for uploads/presigned URLs.
// It may differ from the public console URL — keep the S3 API internal.
const endpoint = process.env.RUSTFS_S3_ENDPOINT || process.env.RUSTFS_ENDPOINT;
const accessKeyId = process.env.RUSTFS_ACCESS_KEY;
const secretAccessKey = process.env.RUSTFS_SECRET_KEY;
const bucket = process.env.RUSTFS_BUCKET || 'portfolio';

let client: S3Client | null = null;

export function isRustFSConfigured(): boolean {
  return Boolean(endpoint && accessKeyId && secretAccessKey);
}

function getClient(): S3Client {
  if (!isRustFSConfigured()) {
    throw new Error('RustFS is not configured. Set RUSTFS_ENDPOINT, RUSTFS_ACCESS_KEY and RUSTFS_SECRET_KEY.');
  }
  if (!client) {
    client = new S3Client({
      endpoint,
      region: 'us-east-1', // RustFS ignores region but the SDK requires one
      credentials: { accessKeyId: accessKeyId!, secretAccessKey: secretAccessKey! },
      forcePathStyle: true,
    });
  }
  return client;
}

export async function putObject(key: string, body: Buffer | Uint8Array, contentType: string): Promise<void> {
  await getClient().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
}

export async function objectExists(key: string): Promise<boolean> {
  try {
    await getClient().send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return true;
  } catch {
    return false;
  }
}

export async function deleteObject(key: string): Promise<void> {
  await getClient().send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

/** Presigned GET URL for a stored object. */
export async function presignGet(key: string, expiresIn = 300): Promise<string> {
  return getSignedUrl(getClient(), new GetObjectCommand({ Bucket: bucket, Key: key }), {
    expiresIn,
  });
}
