import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  HeadBucketCommand,
  CreateBucketCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// RUSTFS_S3_ENDPOINT is the internal S3 API endpoint used for uploads/deletes.
// RUSTFS_PUBLIC_ENDPOINT is the browser-reachable endpoint used only when
// signing download URLs (presigned URLs must resolve for the buyer).
const endpoint = process.env.RUSTFS_S3_ENDPOINT || process.env.RUSTFS_ENDPOINT;
// Public endpoint used only when signing download URLs — must be reachable
// from the buyer's browser. Falls back to the internal endpoint.
const publicEndpoint = process.env.RUSTFS_PUBLIC_ENDPOINT || endpoint;
const accessKeyId = process.env.RUSTFS_ACCESS_KEY;
const secretAccessKey = process.env.RUSTFS_SECRET_KEY;
const bucket = process.env.RUSTFS_BUCKET || 'portfolio';

let client: S3Client | null = null;
let presignClient: S3Client | null = null;

export function isRustFSConfigured(): boolean {
  return Boolean(endpoint && accessKeyId && secretAccessKey);
}

function createClient(endpointUrl: string): S3Client {
  return new S3Client({
    endpoint: endpointUrl,
    region: 'us-east-1', // RustFS ignores region but the SDK requires one
    credentials: { accessKeyId: accessKeyId!, secretAccessKey: secretAccessKey! },
    forcePathStyle: true,
  });
}

function getClient(): S3Client {
  if (!isRustFSConfigured()) {
    throw new Error('RustFS is not configured. Set RUSTFS_ENDPOINT, RUSTFS_ACCESS_KEY and RUSTFS_SECRET_KEY.');
  }
  if (!client) {
    client = createClient(endpoint!);
  }
  return client;
}

function getPresignClient(): S3Client {
  if (!publicEndpoint) return getClient();
  if (!presignClient) {
    presignClient = createClient(publicEndpoint);
  }
  return presignClient;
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
  return getSignedUrl(getPresignClient(), new GetObjectCommand({ Bucket: bucket, Key: key }), {
    expiresIn,
  });
}

/** Ensure the configured bucket exists; creates it on first boot if missing. */
export async function ensureBucket(): Promise<void> {
  if (!isRustFSConfigured()) return;
  try {
    await getClient().send(new HeadBucketCommand({ Bucket: bucket }));
  } catch {
    await getClient().send(new CreateBucketCommand({ Bucket: bucket }));
  }
}
