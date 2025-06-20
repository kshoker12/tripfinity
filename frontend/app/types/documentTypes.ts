export interface VaultDocument {
    id: string;
    name: string;
    type: string;
    url: string;
    aspectRatio?: number; // width/height ratio of the document
}

export interface Code {
    id: string;
    value: string;
    name: string;
}

export interface DocumentState {
    sharedDocuments: VaultDocument[];
    sharedCodes: Code[],
    personalDocuments: {userID: number, documents: VaultDocument[]}[],
    personalCodes: {userID: number, codes: Code[]}[],
}
