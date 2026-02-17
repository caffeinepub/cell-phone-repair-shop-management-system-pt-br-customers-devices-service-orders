import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Set "mo:core/Set";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Array "mo:core/Array";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import Runtime "mo:core/Runtime";

actor {
  type DeviceId = Text;
  type OrderId = Nat;
  type PartId = Text;
  type CustomerId = Text;
  type FinanceId = Text;

  public type UserProfile = {
    name : Text;
    role : Text; // "Admin", "Technician", "Attendant"
    email : Text;
  };

  public type Device = {
    id : DeviceId;
    owner : Text;
    brand : Text;
    model : Text;
    accessories : [Text];
    physicalCondition : Text;
    notes : Text;
  };

  public type ServiceOrder = {
    id : OrderId;
    deviceId : DeviceId;
    reportedIssue : Text;
    diagnosis : Text;
    serviceSummary : Text;
    partsUsed : [PartId];
    partCost : Nat;
    laborCost : Nat;
    totalCost : Nat;
    entryDate : Int;
    deliveryDate : ?Int;
    status : Text;
  };

  public type Part = {
    id : PartId;
    name : Text;
    brand : Text;
    quantity : Nat;
    purchasePrice : Nat;
    salePrice : Nat;
    supplier : Text;
  };

  public type FinanceEntry = {
    id : FinanceId;
    type_ : { #income; #expense };
    amount : Nat;
    paymentMethods : [PaymentMethod];
    entryDate : Int;
    paid : Bool;
  };

  public type PaymentMethod = {
    #pix;
    #card;
    #cash;
    #transfer;
  };

  public type CompanySettings = {
    name : Text;
    logo : ?Storage.ExternalBlob;
    contactNumber : Text;
    templateMsg : Text;
  };

  public type DailyFinanceReport = {
    totalIncomes : Nat;
    totalExpenses : Nat;
    totalPix : Nat;
    totalCard : Nat;
    totalCash : Nat;
    totalTransfer : Nat;
  };

  // State persistence and core logic
  let accessControlState = AccessControl.initState();
  var lastOrderId = 0;
  var currentMonthRevenue : Nat = 0;

  let devices = Map.empty<DeviceId, Device>();
  let orders = Map.empty<OrderId, ServiceOrder>();
  let parts = Map.empty<PartId, Part>();
  let customers = Set.empty<CustomerId>();
  let finances = Map.empty<FinanceId, FinanceEntry>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  var settings : ?CompanySettings = null;

  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // Helper function to check if user is technician or admin
  func isTechnicianOrAdmin(caller : Principal) : Bool {
    if (AccessControl.isAdmin(accessControlState, caller)) {
      return true;
    };
    switch (userProfiles.get(caller)) {
      case (?profile) { profile.role == "Technician" };
      case (null) { false };
    };
  };

  // Helper function to check if user is attendant or admin
  func isAttendantOrAdmin(caller : Principal) : Bool {
    if (AccessControl.isAdmin(accessControlState, caller)) {
      return true;
    };
    switch (userProfiles.get(caller)) {
      case (?profile) { profile.role == "Attendant" };
      case (null) { false };
    };
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    // Users cannot change their own role
    switch (userProfiles.get(caller)) {
      case (?existingProfile) {
        let updatedProfile = { profile with role = existingProfile.role };
        userProfiles.add(caller, updatedProfile);
      };
      case (null) {
        // New profile - default to Attendant, admin can change later
        let newProfile = { profile with role = "Attendant" };
        userProfiles.add(caller, newProfile);
      };
    };
  };

  // Admin-only: Assign user roles
  public shared ({ caller }) func assignUserRole(user : Principal, role : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can assign roles");
    };
    if (role != "Admin" and role != "Technician" and role != "Attendant") {
      Runtime.trap("Invalid role. Must be Admin, Technician, or Attendant");
    };
    switch (userProfiles.get(user)) {
      case (?profile) {
        let updatedProfile = { profile with role = role };
        userProfiles.add(user, updatedProfile);
      };
      case (null) {
        Runtime.trap("User profile not found");
      };
    };
  };

  // 1. Dashboard Candid methods - Requires authentication
  public query ({ caller }) func getOpenServiceOrdersCount() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view dashboard");
    };
    orders.values().filter(func(order) { order.status != "Delivered" }).size();
  };

  public query ({ caller }) func getCurrentMonthRevenue() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view dashboard");
    };
    // Attendants should not see revenue
    if (not (AccessControl.isAdmin(accessControlState, caller)) and not isTechnicianOrAdmin(caller)) {
      switch (userProfiles.get(caller)) {
        case (?profile) {
          if (profile.role == "Attendant") {
            Runtime.trap("Unauthorized: Attendants cannot view revenue data");
          };
        };
        case (null) {};
      };
    };
    currentMonthRevenue;
  };

  public query ({ caller }) func getDevicesWaitingForPartsCount() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view dashboard");
    };
    orders.values().filter(func(order) { order.status == "Waiting for parts" }).size();
  };

  public query ({ caller }) func getCompletedServiceOrdersCount() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view dashboard");
    };
    orders.values().filter(func(order) { order.status == "Delivered" }).size();
  };

  public query ({ caller }) func getMonthlyRevenueChart() : async [(Nat, Nat)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view dashboard");
    };
    // Admin and Technician only
    if (not (AccessControl.isAdmin(accessControlState, caller)) and not isTechnicianOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only admins and technicians can view revenue charts");
    };
    [(1, 100), (2, 150), (3, 200)];
  };

  // 2. Device Management Candid methods
  func validateDeviceInput(device : Device) : () {
    if (device.owner.size() == 0 or device.brand.size() == 0) {
      Runtime.trap("Invalid device input. Please check your input and try again.");
    };
  };

  func validatePartsUsed(partsUsed : [PartId]) : () {
    for (partId in partsUsed.values()) {
      switch (parts.get(partId)) {
        case (null) {
          let errorMsg = "Part " # partId # " not found. Please check your input and try again.";
          Runtime.trap(errorMsg);
        };
        case (?part) {
          if (part.quantity == 0) {
            let errorMsg = "Part " # part.name # " is only available on request. Please check your input and try again.";
            Runtime.trap(errorMsg);
          };
        };
      };
    };
  };

  public shared ({ caller }) func saveDevice(deviceId : DeviceId, device : Device) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can save devices");
    };
    // All authenticated users can save devices
    validateDeviceInput(device);
    let hasDevice = devices.containsKey(deviceId);
    devices.add(deviceId, device);
    if (not hasDevice) {
      customers.add(device.owner);
    };
  };

  public shared ({ caller }) func saveServiceOrder(order : ServiceOrder) : async OrderId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can save service orders");
    };

    let id = if (order.id == 0) {
      lastOrderId += 1;
      lastOrderId;
    } else { order.id };

    switch (devices.get(order.deviceId)) {
      case (null) {
        Runtime.trap("Device not found. Please check your input and try again.");
      };
      case (?device) {
        validateDeviceInput(device);
      };
    };

    validatePartsUsed(order.partsUsed);

    // Technicians can update diagnosis and service summary
    // Attendants can only create and update basic info
    if (order.diagnosis.size() > 0 or order.serviceSummary.size() > 0) {
      if (not (AccessControl.isAdmin(accessControlState, caller)) and not isTechnicianOrAdmin(caller)) {
        Runtime.trap("Unauthorized: Only technicians can update diagnosis and service summary");
      };
    };

    orders.add(id, order);
    id;
  };

  // 3. Inventory Management - Technician or Admin only
  public shared ({ caller }) func savePart(part : Part) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller)) and not isTechnicianOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only admins and technicians can manage inventory");
    };
    parts.add(part.id, part);
  };

  public query ({ caller }) func getAllParts() : async [Part] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view parts");
    };
    parts.values().toArray();
  };

  public shared ({ caller }) func decrementPartStock(partId : PartId, quantity : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller)) and not isTechnicianOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only admins and technicians can modify inventory");
    };
    switch (parts.get(partId)) {
      case (null) { Runtime.trap("Part not found. Please check your input and try again.") };
      case (?part) {
        if (quantity > part.quantity) {
          Runtime.trap("Insufficient stock quantity! Please check your input and try again.");
        };
        let updatedPart = { part with quantity = part.quantity - quantity };
        parts.add(partId, updatedPart);
      };
    };
  };

  public query ({ caller }) func getLowStockInventory() : async [Part] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view inventory alerts");
    };
    let lowStockList = List.empty<Part>();
    for (part in parts.values()) {
      if (part.quantity <= 3) {
        lowStockList.add(part);
      };
    };
    lowStockList.toArray();
  };

  // 4. Finance Candid methods - Admin and Attendant only
  public shared ({ caller }) func saveFinanceEntry(entry : FinanceEntry) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller)) and not isAttendantOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only admins and attendants can manage finances");
    };
    finances.add(entry.id, entry);
  };

  public query ({ caller }) func getAllFinances() : async [FinanceEntry] {
    if (not (AccessControl.isAdmin(accessControlState, caller)) and not isAttendantOrAdmin(caller)) {
      Runtime.trap("Unauthorized: Only admins and attendants can view finances");
    };
    finances.values().toArray();
  };

  public query ({ caller }) func getDailyFinanceReport(day : Int) : async DailyFinanceReport {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view financial reports");
    };
    var totalIncomes = 0;
    var totalExpenses = 0;
    var totalPix = 0;
    var totalCard = 0;
    var totalCash = 0;
    var totalTransfer = 0;

    for (finance in finances.values()) {
      if (finance.entryDate == day) {
        switch (finance.type_) {
          case (#income) { totalIncomes += finance.amount };
          case (#expense) { totalExpenses += finance.amount };
        };

        for (method in finance.paymentMethods.values()) {
          switch (method) {
            case (#pix) { totalPix += finance.amount };
            case (#card) { totalCard += finance.amount };
            case (#cash) { totalCash += finance.amount };
            case (#transfer) { totalTransfer += finance.amount };
          };
        };
      };
    };

    {
      totalIncomes;
      totalExpenses;
      totalPix;
      totalCard;
      totalCash;
      totalTransfer;
    };
  };

  // 5. Company Settings Module - Admin only
  public shared ({ caller }) func saveSettings(newSettings : CompanySettings) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can modify company settings");
    };
    settings := ?newSettings;
  };

  public query ({ caller }) func getSettings() : async ?CompanySettings {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view settings");
    };
    settings;
  };

  // 6. Utility Methods - Authenticated users only
  public query ({ caller }) func getAllDevices() : async [Device] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view devices");
    };
    devices.values().toArray();
  };

  public query ({ caller }) func getDevice(id : DeviceId) : async ?Device {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view devices");
    };
    devices.get(id);
  };

  public query ({ caller }) func getServiceOrder(id : OrderId) : async ?ServiceOrder {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view service orders");
    };
    orders.get(id);
  };

  public query ({ caller }) func getPart(id : PartId) : async ?Part {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view parts");
    };
    parts.get(id);
  };
};
