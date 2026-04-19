export declare class CreateClientDto {
    name: string;
    shortName: string;
    slug: string;
    industry: string;
    siemTechnology?: string;
    color?: string;
    contactName: string;
    contactEmail: string;
    contactPhone?: string;
    contractStatus: string;
    contractStart: string;
    contractEnd?: string;
    vpnCidr: string;
}
export declare class UpdateClientDto {
    name?: string;
    shortName?: string;
    industry?: string;
    siemTechnology?: string;
    color?: string;
    contactName?: string;
    contactEmail?: string;
    contactPhone?: string;
    contractStatus?: string;
    contractEnd?: string;
    vpnCidr?: string;
    isActive?: boolean;
}
export interface ClientResponse {
    id: string;
    slug: string;
    name: string;
    shortName: string;
    industry: string;
    siemTechnology: string;
    color: string;
    contactName: string;
    contactEmail: string;
    contactPhone: string | null;
    contractStatus: string;
    contractStart: string;
    contractEnd: string | null;
    kafkaTopic: string;
    opensearchIndex: string;
    vpnCidr: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    stats: {
        total: number;
        critical: number;
        high: number;
        open: number;
    };
}
export interface ClientsListResponse {
    data: ClientResponse[];
    total: number;
}
