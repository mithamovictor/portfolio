'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.isRustFSConfigured = isRustFSConfigured;
exports.putObject = putObject;
exports.objectExists = objectExists;
exports.deleteObject = deleteObject;
exports.presignGet = presignGet;
exports.ensureBucket = ensureBucket;
const client_s3_1 = require('@aws-sdk/client-s3');
const s3_request_presigner_1 = require('@aws-sdk/s3-request-presigner');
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
let client = null;
let presignClient = null;
function isRustFSConfigured() {
  return Boolean(endpoint && accessKeyId && secretAccessKey);
}
function createClient(endpointUrl) {
  return new client_s3_1.S3Client({
    endpoint: endpointUrl,
    region: 'us-east-1', // RustFS ignores region but the SDK requires one
    credentials: { accessKeyId: accessKeyId, secretAccessKey: secretAccessKey },
    forcePathStyle: true,
  });
}
function getClient() {
  if (!isRustFSConfigured()) {
    throw new Error('RustFS is not configured. Set RUSTFS_ENDPOINT, RUSTFS_ACCESS_KEY and RUSTFS_SECRET_KEY.');
  }
  if (!client) {
    client = createClient(endpoint);
  }
  return client;
}
function getPresignClient() {
  if (!publicEndpoint) return getClient();
  if (!presignClient) {
    presignClient = createClient(publicEndpoint);
  }
  return presignClient;
}
async function putObject(key, body, contentType) {
  await getClient().send(
    new client_s3_1.PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
}
async function objectExists(key) {
  try {
    await getClient().send(new client_s3_1.HeadObjectCommand({ Bucket: bucket, Key: key }));
    return true;
  } catch {
    return false;
  }
}
async function deleteObject(key) {
  await getClient().send(new client_s3_1.DeleteObjectCommand({ Bucket: bucket, Key: key }));
}
/** Presigned GET URL for a stored object. */
async function presignGet(key, expiresIn = 300) {
  return (0, s3_request_presigner_1.getSignedUrl)(
    getPresignClient(),
    new client_s3_1.GetObjectCommand({ Bucket: bucket, Key: key }),
    {
      expiresIn,
    },
  );
}
/** Ensure the configured bucket exists; creates it on first boot if missing. */
async function ensureBucket() {
  if (!isRustFSConfigured()) return;
  try {
    await getClient().send(new client_s3_1.HeadBucketCommand({ Bucket: bucket }));
  } catch {
    await getClient().send(new client_s3_1.CreateBucketCommand({ Bucket: bucket }));
  }
}
