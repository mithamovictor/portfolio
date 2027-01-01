export declare function isRustFSConfigured(): boolean;
export declare function putObject(key: string, body: Buffer | Uint8Array, contentType: string): Promise<void>;
export declare function objectExists(key: string): Promise<boolean>;
export declare function deleteObject(key: string): Promise<void>;
/** Presigned GET URL for a stored object. */
export declare function presignGet(key: string, expiresIn?: number): Promise<string>;
/** Ensure the configured bucket exists; creates it on first boot if missing. */
export declare function ensureBucket(): Promise<void>;
