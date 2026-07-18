import { db } from "./index.ts";
import { LocalDatabase } from "./db-json.ts";
import {
  users,
  organizations,
  projects,
  hotspots,
  sensors,
  trees,
  employeeRequests,
  auditLogs,
  securityEvents
} from "./schema.ts";
import { eq } from "drizzle-orm";

export async function syncDatabase() {
  console.log("Starting Cloud SQL Database Synchronization and Seeding...");

  try {
    // 1. Sync Organizations
    const localOrgs = LocalDatabase.getOrganizations();
    for (const org of localOrgs) {
      const existing = await db.select().from(organizations).where(eq(organizations.id, org.id));
      if (existing.length === 0) {
        await db.insert(organizations).values({
          id: org.id,
          name: org.name,
          type: org.type,
          createdAt: org.createdAt ? new Date(org.createdAt) : new Date(),
        });
        console.log(`Synced Organization: ${org.name}`);
      }
    }

    // 2. Sync Users
    const localUsers = LocalDatabase.getUsers();
    for (const user of localUsers) {
      const existing = await db.select().from(users).where(eq(users.email, user.email));
      if (existing.length === 0) {
        await db.insert(users).values({
          uid: user.id, // Use ID as placeholder Firebase UID
          email: user.email,
          fullName: user.fullName,
          mobile: user.mobile || null,
          organizationId: user.organizationId,
          organizationName: user.organizationName,
          role: user.role,
          status: user.status,
          createdAt: user.createdAt ? new Date(user.createdAt) : new Date(),
        });
        console.log(`Synced User: ${user.fullName}`);
      }
    }

    // 3. Sync Projects
    const localProjects = LocalDatabase.getProjects();
    for (const project of localProjects) {
      const existing = await db.select().from(projects).where(eq(projects.id, project.id));
      if (existing.length === 0) {
        await db.insert(projects).values({
          id: project.id,
          name: project.name,
          code: project.code,
          description: project.description,
          district: project.district,
          gps: project.gps,
          boundary: project.boundary || null,
          hotspotId: project.hotspotId || null,
          interventionType: project.interventionType,
          budget: project.budget,
          waterAllocation: project.waterAllocation,
          startDate: project.startDate,
          endDate: project.endDate,
          governmentOwnerId: project.governmentOwnerId,
          operatorId: project.operatorId,
          contractorId: project.contractorId,
          projectManagerId: project.projectManagerId,
          controlZoneDistrict: project.controlZoneDistrict || null,
          status: project.status,
          tasks: project.tasks || [],
          reports: project.reports || [],
          documents: project.documents || [],
          quotes: project.quotes || [],
          invoices: project.invoices || [],
          requests: project.requests || [],
          impact: project.impact || null,
          createdAt: project.createdAt ? new Date(project.createdAt) : new Date(),
        });
        console.log(`Synced Project: ${project.name}`);
      }
    }

    // 4. Sync Hotspots
    const localHotspots = LocalDatabase.getHotspots();
    for (const hotspot of localHotspots) {
      const existing = await db.select().from(hotspots).where(eq(hotspots.id, hotspot.id));
      if (existing.length === 0) {
        await db.insert(hotspots).values({
          id: hotspot.id,
          name: hotspot.name,
          district: hotspot.district,
          gps: hotspot.gps,
          boundary: hotspot.boundary || null,
          currentTemp: hotspot.currentTemp,
          surfaceTemp: hotspot.surfaceTemp,
          historicalTemp: hotspot.historicalTemp || [],
          hpi: hotspot.hpi,
          hvi: hotspot.hvi,
          metrics: hotspot.metrics,
          confidence: hotspot.confidence,
          status: hotspot.status,
          exposure: hotspot.exposure,
          rootCauses: hotspot.rootCauses,
          createdAt: hotspot.createdAt ? new Date(hotspot.createdAt) : new Date(),
        });
        console.log(`Synced Hotspot: ${hotspot.name}`);
      }
    }

    // 5. Sync Sensors
    const localSensors = LocalDatabase.getSensors();
    for (const sensor of localSensors) {
      const existing = await db.select().from(sensors).where(eq(sensors.id, sensor.id));
      if (existing.length === 0) {
        await db.insert(sensors).values({
          id: sensor.id,
          name: sensor.name,
          type: sensor.type,
          latitude: sensor.latitude,
          longitude: sensor.longitude,
          status: sensor.status,
          lastReading: sensor.lastReading || null,
          history: sensor.history || [],
          associatedAssetId: sensor.associatedAssetId || null,
          createdAt: sensor.createdAt ? new Date(sensor.createdAt) : new Date(),
        });
        console.log(`Synced Sensor: ${sensor.name}`);
      }
    }

    // 6. Sync Trees
    const localTrees = LocalDatabase.getTrees();
    for (const tree of localTrees) {
      const existing = await db.select().from(trees).where(eq(trees.id, tree.id));
      if (existing.length === 0) {
        await db.insert(trees).values({
          id: tree.id,
          qrCode: tree.qrCode,
          species: tree.species,
          approxAgeYears: tree.approxAgeYears,
          plantingDate: tree.plantingDate,
          projectId: tree.projectId,
          latitude: tree.latitude,
          longitude: tree.longitude,
          status: tree.status,
          soilMoisturePercent: tree.soilMoisturePercent,
          waterConsumptionLiters: tree.waterConsumptionLiters,
          lastIrrigated: tree.lastIrrigated,
          photoUrl: tree.photoUrl || null,
          healthTimeline: tree.healthTimeline || [],
        });
        console.log(`Synced Tree: ${tree.qrCode}`);
      }
    }

    // 7. Sync Employee Requests
    const localRequests = LocalDatabase.getAccountRequests();
    for (const req of localRequests) {
      const existing = await db.select().from(employeeRequests).where(eq(employeeRequests.id, req.id));
      if (existing.length === 0) {
        await db.insert(employeeRequests).values({
          id: req.id,
          fullName: req.fullName,
          email: req.email,
          mobile: req.mobile,
          employeeId: req.employeeId,
          jobTitle: req.jobTitle,
          requestedRole: req.requestedRole,
          assignedProjectId: req.assignedProjectId,
          assignedProjectName: req.assignedProjectName,
          contractorId: req.contractorId,
          contractorName: req.contractorName,
          accessDurationMonths: req.accessDurationMonths,
          reason: req.reason,
          status: req.status,
          reviewedBy: req.reviewedBy || null,
          reviewedAt: req.reviewedAt || null,
          createdAt: req.createdAt ? new Date(req.createdAt) : new Date(),
        });
        console.log(`Synced Employee Request: ${req.fullName}`);
      }
    }

    // 8. Sync Audit Logs
    const localLogs = LocalDatabase.getAuditLogs();
    for (const log of localLogs) {
      const existing = await db.select().from(auditLogs).where(eq(auditLogs.id, log.id));
      if (existing.length === 0) {
        await db.insert(auditLogs).values({
          id: log.id,
          userId: log.userId,
          userEmail: log.userEmail,
          userFullName: log.userFullName,
          userRole: log.userRole,
          organizationName: log.organizationName,
          action: log.action,
          entityType: log.entityType,
          entityId: log.entityId,
          details: log.details,
          timestamp: log.timestamp ? new Date(log.timestamp) : new Date(),
        });
        console.log(`Synced Audit Log: ${log.action}`);
      }
    }

    // 9. Sync Security Events
    const localEvents = LocalDatabase.getSecurityEvents();
    for (const evt of localEvents) {
      const existing = await db.select().from(securityEvents).where(eq(securityEvents.id, evt.id));
      if (existing.length === 0) {
        await db.insert(securityEvents).values({
          id: evt.id,
          severity: evt.severity,
          event: evt.event,
          details: evt.details,
          ipAddress: evt.ipAddress || null,
          timestamp: evt.timestamp ? new Date(evt.timestamp) : new Date(),
        });
        console.log(`Synced Security Event: ${evt.event}`);
      }
    }

    console.log("Cloud SQL Database Synchronization complete!");
  } catch (error) {
    console.error("Database synchronization failed:", error);
  }
}
