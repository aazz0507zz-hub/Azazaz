export enum OrganizationType {
  PLATFORM_OPERATOR = "PLATFORM_OPERATOR",
  GOVERNMENT_ENTITY = "GOVERNMENT_ENTITY",
  CONTRACTOR_COMPANY = "CONTRACTOR_COMPANY",
  CONSULTANT = "CONSULTANT",
  TECHNICAL_ENTITY = "TECHNICAL_ENTITY",
  OTHER = "OTHER"
}

export enum UserStatus {
  ACTIVE = "active",
  PENDING = "pending",
  INVITED = "invited",
  SUSPENDED = "suspended",
  ARCHIVED = "archived"
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  mobile?: string;
  organizationId: string;
  organizationName: string;
  role: string;
  status: UserStatus;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  type: OrganizationType;
  createdAt: string;
}

export enum ProjectStatus {
  DETECTED = "Detected",
  AI_ANALYSIS = "AI Analysis",
  TECHNICAL_REVIEW = "Technical Review",
  BUDGET_REVIEW = "Budget Review",
  APPROVED = "Approved",
  ASSIGNED = "Assigned",
  EXECUTION = "Execution",
  FIELD_VERIFICATION = "Field Verification",
  MONITORING = "Monitoring",
  IMPACT_VALIDATED = "Impact Validated",
  COMPLETED = "Completed"
}

export interface ProjectTask {
  id: string;
  title: string;
  status: "todo" | "in_progress" | "done";
  assignedTo?: string;
}

export interface ProjectReport {
  id: string;
  title: string;
  type: "daily" | "weekly" | "monthly";
  content: string;
  waterUsedLiters: number;
  treesPlanted?: number;
  uploadedBy: string;
  createdAt: string;
  photos: string[];
  gps?: { lat: number; lng: number };
}

export interface ProjectDocument {
  id: string;
  name: string;
  url: string;
  type: string;
  createdAt: string;
}

export interface ProjectQuote {
  id: string;
  amount: number;
  details: string;
  submittedBy: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface ProjectInvoice {
  id: string;
  amount: number;
  details: string;
  status: "pending" | "paid" | "rejected";
  createdAt: string;
}

export interface ProjectRequest {
  id: string;
  type: "change_request" | "extension" | "material_approval" | "clarification";
  title: string;
  details: string;
  status: "pending" | "approved" | "rejected";
  submittedBy: string;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  code: string;
  description: string;
  district: string;
  gps: { lat: number; lng: number };
  boundary?: { lat: number; lng: number }[];
  hotspotId?: string;
  interventionType: string;
  budget: number;
  waterAllocation: number; // in Liters
  startDate: string;
  endDate: string;
  governmentOwnerId: string;
  operatorId: string;
  contractorId: string;
  projectManagerId: string;
  controlZoneDistrict?: string; // comparison untreated area
  status: ProjectStatus;
  tasks: ProjectTask[];
  reports: ProjectReport[];
  documents: ProjectDocument[];
  quotes: ProjectQuote[];
  invoices: ProjectInvoice[];
  requests: ProjectRequest[];
  impact?: {
    beforeTempSurface: number;
    afterTempSurface: number;
    beforeTempAir: number;
    afterTempAir: number;
    beforeShadeArea: number;
    afterShadeArea: number;
    beforeCanopyCoverage: number;
    afterCanopyCoverage: number;
    beneficiaries: number;
    rawChangeDegrees: number;
    weatherEffectDegrees: number;
    controlZoneChangeDegrees: number;
    estimatedInterventionEffectDegrees: number;
    confidence: number;
  };
  createdAt: string;
}

export interface HotspotMetric {
  surfaceTemp: number;
  airTemp: number;
  humidity: number;
  vegetationDeficit: number; // 0-100
  shadeDeficit: number; // 0-100
}

export interface Hotspot {
  id: string;
  name: string; // District or Landmark
  district: string;
  gps: { lat: number; lng: number };
  boundary?: { lat: number; lng: number }[];
  currentTemp: number;
  surfaceTemp: number;
  historicalTemp: { date: string; temp: number }[];
  hpi: number; // Heat Priority Index (0-100)
  hvi: number; // Heat Vulnerability Index (0-100)
  metrics: HotspotMetric;
  confidence: number; // Data confidence %
  status: "critical" | "high" | "moderate" | "normal";
  exposure: {
    population: number;
    density: number;
    childrenCount: number;
    elderlyCount: number;
    hospitalsCount: number;
    schoolsCount: number;
    mosquesCount: number;
    outdoorWorkersCount: number;
    publicSpacesCount: number;
    transitCount: number;
    dailyFootfall: number;
  };
  rootCauses: {
    category: "urban" | "environmental" | "operational" | "human_activity";
    primary: string;
    secondary: string[];
    aiConfidence: number;
    dataConfidence: number;
    whyExplanation?: string;
  };
  createdAt: string;
}

export enum SensorType {
  DEDICATED_CLIMATE = "DEDICATED_CLIMATE",
  DUAL_PURPOSE_ENVIRONMENTAL_NODE = "DUAL_PURPOSE_ENVIRONMENTAL_NODE", // fill level + climate
  UPGRADE_CANDIDATE = "UPGRADE_CANDIDATE",
  COVERAGE_GAP = "COVERAGE_GAP"
}

export interface Sensor {
  id: string;
  name: string;
  type: SensorType;
  latitude: number;
  longitude: number;
  status: "active" | "offline" | "stale" | "issue";
  lastReading?: {
    timestamp: string;
    temperature: number;
    humidity: number;
    fillLevel?: number; // for dual purpose
    battery: number;
    signal: number;
  };
  history: {
    timestamp: string;
    temperature: number;
    humidity: number;
    fillLevel?: number;
  }[];
  associatedAssetId?: string;
  createdAt: string;
}

export enum MunicipalAssetType {
  SMART_WASTE_CONTAINER = "SMART_WASTE_CONTAINER",
  SMART_LIGHT_POLE = "SMART_LIGHT_POLE",
  MUNICIPAL_BUILDING = "MUNICIPAL_BUILDING",
  PARK = "PARK"
}

export interface MunicipalAsset {
  id: string;
  name: string;
  type: MunicipalAssetType;
  latitude: number;
  longitude: number;
  hasClimateSensor: boolean;
  sensorId?: string;
}

export interface EmployeeAccountRequest {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  employeeId: string;
  jobTitle: string;
  requestedRole: string;
  assignedProjectId: string;
  assignedProjectName: string;
  contractorId: string;
  contractorName: string;
  accessDurationMonths: number;
  reason: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface WaterSource {
  id: string;
  name: string;
  type: "treated" | "well" | "rain_harvested" | "municipal";
  availableLiters: number;
  usedLiters: number;
  reservedLiters: number;
}

export interface Tree {
  id: string;
  qrCode: string;
  species: string;
  approxAgeYears: number;
  plantingDate: string;
  projectId: string;
  latitude: number;
  longitude: number;
  status: "healthy" | "stress" | "sick" | "dead";
  soilMoisturePercent: number;
  waterConsumptionLiters: number;
  lastIrrigated: string;
  photoUrl?: string;
  healthTimeline: {
    date: string;
    status: "healthy" | "stress" | "sick" | "dead";
    notes: string;
  }[];
}

export interface TreeSpecies {
  nameAr: string;
  nameEn: string;
  canopyDiameterMeters: number;
  shadePotentialPercent: number;
  droughtTolerance: "high" | "medium" | "low";
  suitabilityScoreForHail: number; // 0-100
  waterPerSqmShadeLiters: number; // water required per sqm shade per year
}

export interface ClimateMemoryRecord {
  id: string;
  interventionType: string;
  district: string;
  treeSpecies?: string[];
  waterUsedLiters: number;
  costSar: number;
  survivalRatePercent: number;
  shadeAreaSqm: number;
  coolingImpactDegrees: number;
  contractorName: string;
  durationDays: number;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userEmail: string;
  userFullName: string;
  userRole: string;
  organizationName: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  timestamp: string;
}

export interface SecurityEvent {
  id: string;
  severity: "high" | "medium" | "low";
  event: string;
  details: string;
  ipAddress?: string;
  timestamp: string;
}

export interface ClimatePrediction {
  timestamp: string;
  hoursAhead: number;
  expectedMaxTemp: number;
  heatStressRisk: "low" | "medium" | "high" | "critical";
  affectedDistricts: string[];
}
