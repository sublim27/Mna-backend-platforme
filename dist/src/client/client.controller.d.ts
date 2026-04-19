import type { Response } from 'express';
import { ClientsService } from './client.service';
import { CreateClientDto, UpdateClientDto } from './dto/client.dto';
import { UpdateManifestFieldsDto, UpdateRawManifestDto } from './dto/manifest.dto';
export declare class ClientsController {
    private readonly clientsService;
    constructor(clientsService: ClientsService);
    create(dto: CreateClientDto): Promise<{
        contactPhone: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        shortName: string;
        slug: string;
        industry: string;
        siemTechnology: string;
        color: string;
        contactName: string;
        contactEmail: string;
        contractStatus: import("@prisma/client").$Enums.ContractStatus;
        contractStart: Date;
        contractEnd: Date | null;
        vpnCidr: string;
        isActive: boolean;
        kafkaTopic: string;
        opensearchIndex: string;
        fluentbitConfig: import(".prisma/client/runtime/client").JsonValue;
        rawManifests: import(".prisma/client/runtime/client").JsonValue | null;
        manifestFields: import(".prisma/client/runtime/client").JsonValue | null;
        deployStatus: string;
        deployedAt: Date | null;
    }>;
    findAll(): Promise<{
        stats: {
            total: number;
            critical: number;
            high: number;
            open: number;
        };
        contactPhone: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        shortName: string;
        slug: string;
        industry: string;
        siemTechnology: string;
        color: string;
        contactName: string;
        contactEmail: string;
        contractStatus: import("@prisma/client").$Enums.ContractStatus;
        contractStart: Date;
        contractEnd: Date | null;
        vpnCidr: string;
        isActive: boolean;
        kafkaTopic: string;
        opensearchIndex: string;
        fluentbitConfig: import(".prisma/client/runtime/client").JsonValue;
        rawManifests: import(".prisma/client/runtime/client").JsonValue | null;
        manifestFields: import(".prisma/client/runtime/client").JsonValue | null;
        deployStatus: string;
        deployedAt: Date | null;
    }[]>;
    getStats(slug: string): Promise<{
        bySeverity: {
            [k: string]: number;
        };
        byStatus: {
            [k: string]: number;
        };
        total: number;
    }>;
    downloadBundle(slug: string, res: Response): Promise<void>;
    getManifests(slug: string): Promise<import("./manifests/manifest.generator").GeneratedManifests>;
    updateManifestFields(slug: string, dto: UpdateManifestFieldsDto): Promise<import("./manifests/manifest.generator").GeneratedManifests>;
    updateRawManifests(slug: string, dto: UpdateRawManifestDto): Promise<import("./manifests/manifest.generator").GeneratedManifests>;
    resetRawManifests(slug: string): Promise<{
        message: string;
    }>;
    getDeployStatus(slug: string): Promise<{
        deployStatus: string;
        deployedAt: Date | null;
        namespace: string;
        pods: {
            name: string;
            status: string;
            ready: boolean;
            restarts: number;
        }[];
    }>;
    deploy(slug: string): Promise<{
        status: string;
        message: string;
        details: {
            namespace: string;
            daemonset: string;
            kafkaTopic: string;
            opensearchIndex: string;
        };
    }>;
    undeploy(slug: string): Promise<{
        status: string;
        message: string;
    }>;
    restartDeployment(slug: string): Promise<{
        status: string;
        message: string;
    }>;
    findOne(slug: string): Promise<{
        contactPhone: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        shortName: string;
        slug: string;
        industry: string;
        siemTechnology: string;
        color: string;
        contactName: string;
        contactEmail: string;
        contractStatus: import("@prisma/client").$Enums.ContractStatus;
        contractStart: Date;
        contractEnd: Date | null;
        vpnCidr: string;
        isActive: boolean;
        kafkaTopic: string;
        opensearchIndex: string;
        fluentbitConfig: import(".prisma/client/runtime/client").JsonValue;
        rawManifests: import(".prisma/client/runtime/client").JsonValue | null;
        manifestFields: import(".prisma/client/runtime/client").JsonValue | null;
        deployStatus: string;
        deployedAt: Date | null;
    }>;
    update(slug: string, dto: UpdateClientDto): Promise<{
        contactPhone: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        shortName: string;
        slug: string;
        industry: string;
        siemTechnology: string;
        color: string;
        contactName: string;
        contactEmail: string;
        contractStatus: import("@prisma/client").$Enums.ContractStatus;
        contractStart: Date;
        contractEnd: Date | null;
        vpnCidr: string;
        isActive: boolean;
        kafkaTopic: string;
        opensearchIndex: string;
        fluentbitConfig: import(".prisma/client/runtime/client").JsonValue;
        rawManifests: import(".prisma/client/runtime/client").JsonValue | null;
        manifestFields: import(".prisma/client/runtime/client").JsonValue | null;
        deployStatus: string;
        deployedAt: Date | null;
    }>;
    remove(slug: string): Promise<{
        contactPhone: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        shortName: string;
        slug: string;
        industry: string;
        siemTechnology: string;
        color: string;
        contactName: string;
        contactEmail: string;
        contractStatus: import("@prisma/client").$Enums.ContractStatus;
        contractStart: Date;
        contractEnd: Date | null;
        vpnCidr: string;
        isActive: boolean;
        kafkaTopic: string;
        opensearchIndex: string;
        fluentbitConfig: import(".prisma/client/runtime/client").JsonValue;
        rawManifests: import(".prisma/client/runtime/client").JsonValue | null;
        manifestFields: import(".prisma/client/runtime/client").JsonValue | null;
        deployStatus: string;
        deployedAt: Date | null;
    }>;
}
