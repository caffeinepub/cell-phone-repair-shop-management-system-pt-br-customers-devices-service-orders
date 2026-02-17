export const idlFactory = ({ IDL }: any) => {
  const UserRole = IDL.Variant({
    admin: IDL.Null,
    user: IDL.Null,
    guest: IDL.Null,
  });
  
  const UserProfile = IDL.Record({
    name: IDL.Text,
    role: IDL.Text,
    email: IDL.Text,
  });

  const DeviceId = IDL.Text;
  const Device = IDL.Record({
    id: DeviceId,
    owner: IDL.Text,
    brand: IDL.Text,
    model: IDL.Text,
    accessories: IDL.Vec(IDL.Text),
    physicalCondition: IDL.Text,
    notes: IDL.Text,
  });

  const OrderId = IDL.Nat;
  const PartId = IDL.Text;
  const ServiceOrder = IDL.Record({
    id: OrderId,
    deviceId: DeviceId,
    reportedIssue: IDL.Text,
    diagnosis: IDL.Text,
    serviceSummary: IDL.Text,
    partsUsed: IDL.Vec(PartId),
    partCost: IDL.Nat,
    laborCost: IDL.Nat,
    totalCost: IDL.Nat,
    entryDate: IDL.Int,
    deliveryDate: IDL.Opt(IDL.Int),
    status: IDL.Text,
  });

  const Part = IDL.Record({
    id: PartId,
    name: IDL.Text,
    brand: IDL.Text,
    quantity: IDL.Nat,
    purchasePrice: IDL.Nat,
    salePrice: IDL.Nat,
    supplier: IDL.Text,
  });

  const PaymentMethod = IDL.Variant({
    pix: IDL.Null,
    card: IDL.Null,
    cash: IDL.Null,
    transfer: IDL.Null,
  });

  const FinanceId = IDL.Text;
  const FinanceEntry = IDL.Record({
    id: FinanceId,
    type_: IDL.Variant({ income: IDL.Null, expense: IDL.Null }),
    amount: IDL.Nat,
    paymentMethods: IDL.Vec(PaymentMethod),
    entryDate: IDL.Int,
    paid: IDL.Bool,
  });

  const ExternalBlob = IDL.Text;
  const CompanySettings = IDL.Record({
    name: IDL.Text,
    logo: IDL.Opt(ExternalBlob),
    contactNumber: IDL.Text,
    templateMsg: IDL.Text,
  });

  const DailyFinanceReport = IDL.Record({
    totalIncomes: IDL.Nat,
    totalExpenses: IDL.Nat,
    totalPix: IDL.Nat,
    totalCard: IDL.Nat,
    totalCash: IDL.Nat,
    totalTransfer: IDL.Nat,
  });

  return IDL.Service({
    assignCallerUserRole: IDL.Func([IDL.Principal, UserRole], [], []),
    assignUserRole: IDL.Func([IDL.Principal, IDL.Text], [], []),
    decrementPartStock: IDL.Func([PartId, IDL.Nat], [], []),
    getAllDevices: IDL.Func([], [IDL.Vec(Device)], ['query']),
    getAllFinances: IDL.Func([], [IDL.Vec(FinanceEntry)], ['query']),
    getAllParts: IDL.Func([], [IDL.Vec(Part)], ['query']),
    getCallerUserProfile: IDL.Func([], [IDL.Opt(UserProfile)], ['query']),
    getCallerUserRole: IDL.Func([], [UserRole], ['query']),
    getCompletedServiceOrdersCount: IDL.Func([], [IDL.Nat], ['query']),
    getCurrentMonthRevenue: IDL.Func([], [IDL.Nat], ['query']),
    getDailyFinanceReport: IDL.Func([IDL.Int], [DailyFinanceReport], ['query']),
    getDevice: IDL.Func([DeviceId], [IDL.Opt(Device)], ['query']),
    getDevicesWaitingForPartsCount: IDL.Func([], [IDL.Nat], ['query']),
    getLowStockInventory: IDL.Func([], [IDL.Vec(Part)], ['query']),
    getMonthlyRevenueChart: IDL.Func([], [IDL.Vec(IDL.Tuple(IDL.Nat, IDL.Nat))], ['query']),
    getOpenServiceOrdersCount: IDL.Func([], [IDL.Nat], ['query']),
    getPart: IDL.Func([PartId], [IDL.Opt(Part)], ['query']),
    getServiceOrder: IDL.Func([OrderId], [IDL.Opt(ServiceOrder)], ['query']),
    getSettings: IDL.Func([], [IDL.Opt(CompanySettings)], ['query']),
    getUserProfile: IDL.Func([IDL.Principal], [IDL.Opt(UserProfile)], ['query']),
    isCallerAdmin: IDL.Func([], [IDL.Bool], ['query']),
    saveCallerUserProfile: IDL.Func([UserProfile], [], []),
    saveDevice: IDL.Func([DeviceId, Device], [], []),
    saveFinanceEntry: IDL.Func([FinanceEntry], [], []),
    savePart: IDL.Func([Part], [], []),
    saveServiceOrder: IDL.Func([ServiceOrder], [OrderId], []),
    saveSettings: IDL.Func([CompanySettings], [], []),
  });
};
