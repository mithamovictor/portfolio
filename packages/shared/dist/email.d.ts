export declare function isEmailConfigured(): boolean;
export declare function sendEmail(to: string, subject: string, htmlContent: string): Promise<void>;
export declare function baseEmailTemplate(title: string, bodyHtml: string): string;
