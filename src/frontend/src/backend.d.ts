import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Part {
    id: PartId;
    purchasePrice: bigint;
    supplier: string;
    name: string;
    quantity: bigint;
    salePrice: bigint;
    brand: string;
}
export type PartId = string;
export type DeviceId = string;
export interface DailyFinanceReport {
    totalTransfer: bigint;
    totalCard: bigint;
    totalCash: bigint;
    totalPix: bigint;
    totalExpenses: bigint;
    totalIncomes: bigint;
}
export interface Device {
    id: DeviceId;
    model: string;
    accessories: Array<string>;
    owner: string;
    notes: string;
    physicalCondition: string;
    brand: string;
}
export interface FinanceEntry {
    id: FinanceId;
    entryDate: bigint;
    paid: boolean;
    type: Variant_expense_income;
    amount: bigint;
    paymentMethods: Array<PaymentMethod>;
}
export interface ServiceOrder {
    id: OrderId;
    status: string;
    entryDate: bigint;
    partsUsed: Array<PartId>;
    partCost: bigint;
    reportedIssue: string;
    deliveryDate?: bigint;
    totalCost: bigint;
    diagnosis: string;
    deviceId: DeviceId;
    laborCost: bigint;
    serviceSummary: string;
}
export type FinanceId = string;
export interface CompanySettings {
    logo?: ExternalBlob;
    name: string;
    templateMsg: string;
    contactNumber: string;
}
export type OrderId = bigint;
export interface UserProfile {
    name: string;
    role: string;
    email: string;
}
export enum PaymentMethod {
    pix = "pix",
    card = "card",
    cash = "cash",
    transfer = "transfer"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_expense_income {
    expense = "expense",
    income = "income"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignUserRole(user: Principal, role: string): Promise<void>;
    decrementPartStock(partId: PartId, quantity: bigint): Promise<void>;
    getAllDevices(): Promise<Array<Device>>;
    getAllFinances(): Promise<Array<FinanceEntry>>;
    getAllParts(): Promise<Array<Part>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCompletedServiceOrdersCount(): Promise<bigint>;
    getCurrentMonthRevenue(): Promise<bigint>;
    getDailyFinanceReport(day: bigint): Promise<DailyFinanceReport>;
    getDevice(id: DeviceId): Promise<Device | null>;
    getDevicesWaitingForPartsCount(): Promise<bigint>;
    getLowStockInventory(): Promise<Array<Part>>;
    getMonthlyRevenueChart(): Promise<Array<[bigint, bigint]>>;
    getOpenServiceOrdersCount(): Promise<bigint>;
    getPart(id: PartId): Promise<Part | null>;
    getServiceOrder(id: OrderId): Promise<ServiceOrder | null>;
    getSettings(): Promise<CompanySettings | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveDevice(deviceId: DeviceId, device: Device): Promise<void>;
    saveFinanceEntry(entry: FinanceEntry): Promise<void>;
    savePart(part: Part): Promise<void>;
    saveServiceOrder(order: ServiceOrder): Promise<OrderId>;
    saveSettings(newSettings: CompanySettings): Promise<void>;
}
