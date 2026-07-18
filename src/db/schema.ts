import { pgTable, text, integer, real, timestamp, jsonb, serial, boolean } from "drizzle-orm/pg-core";

// Define the 'users' table (linked to Firebase Auth uid)
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull(),
  mobile: text("mobile"),
  organizationId: text("organization_id").notNull(),
  organizationName: text("organization_name").notNull(),
  role: text("role").notNull(),
  status: text("status").notNull(), // UserStatus enum
  createdAt: timestamp("created_at").defaultNow(),
});

// Define the 'organizations' table
export const organizations = pgTable("organizations", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Define the 'projects' table
export const projects = pgTable("projects", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code").notNull(),
  description: text("description").notNull(),
  district: text("district").notNull(),
  gps: jsonb("gps").notNull(), // { lat, lng }
  boundary: jsonb("boundary"), // Array of { lat, lng }
  hotspotId: text("hotspot_id"),
  interventionType: text("intervention_type").notNull(),
  budget: integer("budget").notNull(),
  waterAllocation: integer("water_allocation").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  governmentOwnerId: text("government_owner_id").notNull(),
  operatorId: text("operator_id").notNull(),
  contractorId: text("contractor_id").notNull(),
  projectManagerId: text("project_manager_id").notNull(),
  controlZoneDistrict: text("control_zone_district"),
  status: text("status").notNull(), // ProjectStatus enum
  tasks: jsonb("tasks").notNull(), // Array of ProjectTask
  reports: jsonb("reports").notNull(), // Array of ProjectReport
  documents: jsonb("documents").notNull(), // Array of ProjectDocument
  quotes: jsonb("quotes").notNull(), // Array of ProjectQuote
  invoices: jsonb("invoices").notNull(), // Array of ProjectInvoice
  requests: jsonb("requests").notNull(), // Array of ProjectRequest
  impact: jsonb("impact"), // Project impact metrics
  createdAt: timestamp("created_at").defaultNow(),
});

// Define the 'hotspots' table
export const hotspots = pgTable("hotspots", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  district: text("district").notNull(),
  gps: jsonb("gps").notNull(),
  boundary: jsonb("boundary"),
  currentTemp: real("current_temp").notNull(),
  surfaceTemp: real("surface_temp").notNull(),
  historicalTemp: jsonb("historical_temp").notNull(),
  hpi: real("hpi").notNull(),
  hvi: real("hvi").notNull(),
  metrics: jsonb("metrics").notNull(),
  confidence: real("confidence").notNull(),
  status: text("status").notNull(),
  exposure: jsonb("exposure").notNull(),
  rootCauses: jsonb("root_causes").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Define the 'sensors' table
export const sensors = pgTable("sensors", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // SensorType enum
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  status: text("status").notNull(),
  lastReading: jsonb("last_reading"),
  history: jsonb("history").notNull(),
  associatedAssetId: text("associated_asset_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Define the 'trees' table
export const trees = pgTable("trees", {
  id: text("id").primaryKey(),
  qrCode: text("qr_code").notNull(),
  species: text("species").notNull(),
  approxAgeYears: integer("approx_age_years").notNull(),
  plantingDate: text("planting_date").notNull(),
  projectId: text("project_id").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  status: text("status").notNull(),
  soilMoisturePercent: real("soil_moisture_percent").notNull(),
  waterConsumptionLiters: real("water_consumption_liters").notNull(),
  lastIrrigated: text("last_irrigated").notNull(),
  photoUrl: text("photo_url"),
  healthTimeline: jsonb("health_timeline").notNull(),
});

// Define the 'employee_requests' table
export const employeeRequests = pgTable("employee_requests", {
  id: text("id").primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  mobile: text("mobile").notNull(),
  employeeId: text("employee_id").notNull(),
  jobTitle: text("job_title").notNull(),
  requestedRole: text("requested_role").notNull(),
  assignedProjectId: text("assigned_project_id").notNull(),
  assignedProjectName: text("assigned_project_name").notNull(),
  contractorId: text("contractor_id").notNull(),
  contractorName: text("contractor_name").notNull(),
  accessDurationMonths: integer("access_duration_months").notNull(),
  reason: text("reason").notNull(),
  status: text("status").notNull(),
  reviewedBy: text("reviewed_by"),
  reviewedAt: text("reviewed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Define the 'audit_logs' table
export const auditLogs = pgTable("audit_logs", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  userEmail: text("user_email").notNull(),
  userFullName: text("user_full_name").notNull(),
  userRole: text("user_role").notNull(),
  organizationName: text("organization_name").notNull(),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  details: text("details").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Define the 'security_events' table
export const securityEvents = pgTable("security_events", {
  id: text("id").primaryKey(),
  severity: text("severity").notNull(),
  event: text("event").notNull(),
  details: text("details").notNull(),
  ipAddress: text("ip_address"),
  timestamp: timestamp("timestamp").defaultNow(),
});
