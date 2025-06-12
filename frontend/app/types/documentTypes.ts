export interface VaultDocument {
    id: string;
    name: string;
}

export interface Code {
    id: string;
    value: string;
}

export interface DocumentState {
    sharedDocuments: VaultDocument[];
    sharedCodes: Code[],
    personalDocuments: VaultDocument[],
    personalCodes: Code[],
}
