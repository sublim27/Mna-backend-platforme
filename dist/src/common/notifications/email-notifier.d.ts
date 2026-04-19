type IncidentEmailPayload = {
    incidentId: string;
    title: string;
    description: string;
    severity: string;
    status: string;
    recipients: string[];
};
type NotifyResult = {
    sent: true;
    count: number;
} | {
    sent: false;
    reason: string;
};
export declare function sendIncidentCreatedEmail(payload: IncidentEmailPayload): Promise<NotifyResult>;
export {};
