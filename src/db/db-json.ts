import fs from "fs";
import path from "path";
import {
  User,
  UserStatus,
  Organization,
  OrganizationType,
  Project,
  ProjectStatus,
  Hotspot,
  Sensor,
  SensorType,
  MunicipalAsset,
  MunicipalAssetType,
  EmployeeAccountRequest,
  WaterSource,
  Tree,
  TreeSpecies,
  ClimateMemoryRecord,
  AuditLog,
  SecurityEvent
} from "../types";

const DB_PATH = path.join(process.cwd(), "db.json");

export interface DatabaseSchema {
  users: User[];
  organizations: Organization[];
  projects: Project[];
  hotspots: Hotspot[];
  sensors: Sensor[];
  municipalAssets: MunicipalAsset[];
  accountRequests: EmployeeAccountRequest[];
  waterSources: WaterSource[];
  trees: Tree[];
  treeSpecies: TreeSpecies[];
  climateMemory: ClimateMemoryRecord[];
  auditLogs: AuditLog[];
  securityEvents: SecurityEvent[];
}

const DEFAULT_ORGANIZATIONS: Organization[] = [
  { id: "org-operator", name: "شركة تشغيل كوبيلوت المناخ", type: OrganizationType.PLATFORM_OPERATOR, createdAt: new Date().toISOString() },
  { id: "org-gov", name: "أمانة منطقة حائل", type: OrganizationType.GOVERNMENT_ENTITY, createdAt: new Date().toISOString() },
  { id: "org-contractor", name: "شركة الشمال للمقاولات الزراعية", type: OrganizationType.CONTRACTOR_COMPANY, createdAt: new Date().toISOString() }
];

const DEFAULT_USERS: User[] = [
  { id: "user-operator", email: "A1@a.com", fullName: "المهندس سليمان الحربي", role: "platform_operator", organizationId: "org-operator", organizationName: "شركة تشغيل كوبيلوت المناخ", status: UserStatus.ACTIVE, createdAt: new Date().toISOString() },
  { id: "user-gov", email: "A2@a.com", fullName: "سعادة الدكتور فهد الشمري", role: "government_admin", organizationId: "org-gov", organizationName: "أمانة منطقة حائل", status: UserStatus.ACTIVE, createdAt: new Date().toISOString() },
  { id: "user-contractor", email: "a3@a.com", fullName: "الأستاذ خالد الرشيدي", role: "contractor_admin", organizationId: "org-contractor", organizationName: "شركة الشمال للمقاولات الزراعية", status: UserStatus.ACTIVE, createdAt: new Date().toISOString() }
];

const DEFAULT_HOTSPOTS: Hotspot[] = [
  {
    id: "hotspot-1",
    name: "حي برزان - السوق القديم",
    district: "حي برزان",
    gps: { lat: 27.5185, lng: 41.6912 },
    boundary: [
      { lat: 27.5200, lng: 41.6890 },
      { lat: 27.5200, lng: 41.6930 },
      { lat: 27.5170, lng: 41.6930 },
      { lat: 27.5170, lng: 41.6890 }
    ],
    currentTemp: 44.8,
    surfaceTemp: 52.3,
    historicalTemp: [
      { date: "06:00", temp: 31.0 },
      { date: "09:00", temp: 37.5 },
      { date: "12:00", temp: 43.2 },
      { date: "15:00", temp: 44.8 },
      { date: "18:00", temp: 41.5 }
    ],
    hpi: 88,
    hvi: 92,
    metrics: {
      surfaceTemp: 52.3,
      airTemp: 44.8,
      humidity: 12,
      vegetationDeficit: 85,
      shadeDeficit: 90
    },
    confidence: 89,
    status: "critical",
    exposure: {
      population: 24500,
      density: 120,
      childrenCount: 5200,
      elderlyCount: 2800,
      hospitalsCount: 1,
      schoolsCount: 4,
      mosquesCount: 6,
      outdoorWorkersCount: 450,
      publicSpacesCount: 1,
      transitCount: 3,
      dailyFootfall: 15000
    },
    rootCauses: {
      category: "urban",
      primary: "الكثافة العمرانية العالية وغياب الأسطح الباردة وعواكس الحرارة",
      secondary: ["انعدام الغطاء الشجري والمسطحات الخضراء", "استخدام أسفلت داكن يمتص الحرارة بشكل كامل", "انبعاثات عوادم المكيفات والسيارات في الممرات الضيقة"],
      aiConfidence: 94,
      dataConfidence: 89,
      whyExplanation: "يعاني حي برزان من كثافة بنائية عالية وممرات ضيقة تمنع التهوية الطبيعية، مع غطاء إسفلتي كامل يمتص الإشعاع الشمسي نهاراً ويبعثه حرارةً ليلاً (تأثير الجزيرة الحرارية الحضرية) بالتزامن مع فقر شديد في الغطاء النباتي والتظليل."
    },
    createdAt: new Date().toISOString()
  },
  {
    id: "hotspot-2",
    name: "محيط جامعة حائل والمنطقة الصناعية",
    district: "حي المطار والجامعة",
    gps: { lat: 27.5612, lng: 41.7245 },
    boundary: [
      { lat: 27.5640, lng: 41.7210 },
      { lat: 27.5640, lng: 41.7280 },
      { lat: 27.5580, lng: 41.7280 },
      { lat: 27.5580, lng: 41.7210 }
    ],
    currentTemp: 43.5,
    surfaceTemp: 55.1,
    historicalTemp: [
      { date: "06:00", temp: 29.5 },
      { date: "09:00", temp: 35.8 },
      { date: "12:00", temp: 41.9 },
      { date: "15:00", temp: 43.5 },
      { date: "18:00", temp: 40.1 }
    ],
    hpi: 82,
    hvi: 78,
    metrics: {
      surfaceTemp: 55.1,
      airTemp: 43.5,
      humidity: 10,
      vegetationDeficit: 92,
      shadeDeficit: 88
    },
    confidence: 84,
    status: "high",
    exposure: {
      population: 18000,
      density: 65,
      childrenCount: 1500,
      elderlyCount: 900,
      hospitalsCount: 0,
      schoolsCount: 2,
      mosquesCount: 3,
      outdoorWorkersCount: 950,
      publicSpacesCount: 0,
      transitCount: 4,
      dailyFootfall: 22000
    },
    rootCauses: {
      category: "environmental",
      primary: "المساحات الإسفلتية المفتوحة ومواقف السيارات الضخمة غير المظللة",
      secondary: ["تأثير الهناجر الصناعية المعدنية التي تعيد إشعاع الحرارة", "افتقار الأرصفة والمشايات للأشجار عريضة الظل"],
      aiConfidence: 88,
      dataConfidence: 84,
      whyExplanation: "أظهرت القياسات أن مواقف سيارات الجامعة والمنطقة المجاورة المغطاة بالإسفلت دون تظليل، إلى جانب الهناجر الصناعية المعدنية، تعمل كمجمعات حرارية عملاقة ترفع درجة حرارة الهواء المحيط بمقدار 4 درجات عن المناطق الطبيعية المجاورة."
    },
    createdAt: new Date().toISOString()
  },
  {
    id: "hotspot-3",
    name: "حي النقرة التجاري ومواقف المجمعات",
    district: "حي النقرة",
    gps: { lat: 27.4950, lng: 41.6720 },
    boundary: [
      { lat: 27.4980, lng: 41.6690 },
      { lat: 27.4980, lng: 41.6750 },
      { lat: 27.4920, lng: 41.6750 },
      { lat: 27.4920, lng: 41.6690 }
    ],
    currentTemp: 42.1,
    surfaceTemp: 49.8,
    historicalTemp: [
      { date: "06:00", temp: 28.0 },
      { date: "09:00", temp: 34.0 },
      { date: "12:00", temp: 40.5 },
      { date: "15:00", temp: 42.1 },
      { date: "18:00", temp: 39.0 }
    ],
    hpi: 74,
    hvi: 81,
    metrics: {
      surfaceTemp: 49.8,
      airTemp: 42.1,
      humidity: 14,
      vegetationDeficit: 75,
      shadeDeficit: 80
    },
    confidence: 91,
    status: "moderate",
    exposure: {
      population: 32000,
      density: 95,
      childrenCount: 7100,
      elderlyCount: 3400,
      hospitalsCount: 2,
      schoolsCount: 6,
      mosquesCount: 8,
      outdoorWorkersCount: 220,
      publicSpacesCount: 2,
      transitCount: 5,
      dailyFootfall: 18000
    },
    rootCauses: {
      category: "operational",
      primary: "توسع الأنشطة التجارية العشوائي على حساب الرقعة الخضراء",
      secondary: ["غياب الممرات المظللة للمشاة بين مواقف المجمعات والمداخل", "ضعف أنظمة الري التجميلية وعدم كفاءتها"],
      aiConfidence: 91,
      dataConfidence: 91,
      whyExplanation: "يمتاز حي النقرة بالحيوية التجارية العالية، لكن التطوير السريع ركز على تأمين مواقف السيارات الإسفلتية مع تغييب كامل للمسطحات الشجرية الخافضة للحرارة، مما يتسبب في تعرض الزوار والمشاة لإجهاد حراري مرتفع خلال فترة الظهيرة."
    },
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_SENSORS: Sensor[] = [
  {
    id: "sensor-bin-1",
    name: "عقدة بيئية ذكية رقم 104 - حاوية حي برزان",
    type: SensorType.DUAL_PURPOSE_ENVIRONMENTAL_NODE,
    latitude: 27.5182,
    longitude: 41.6910,
    status: "active",
    lastReading: {
      timestamp: new Date().toISOString(),
      temperature: 44.8,
      humidity: 12,
      fillLevel: 62,
      battery: 88,
      signal: 94
    },
    history: [
      { timestamp: "2026-07-18T06:00:00Z", temperature: 31.0, humidity: 22, fillLevel: 40 },
      { timestamp: "2026-07-18T09:00:00Z", temperature: 37.5, humidity: 18, fillLevel: 45 },
      { timestamp: "2026-07-18T12:00:00Z", temperature: 43.2, humidity: 14, fillLevel: 55 },
      { timestamp: "2026-07-18T15:00:00Z", temperature: 44.8, humidity: 12, fillLevel: 62 }
    ],
    associatedAssetId: "asset-bin-1",
    createdAt: new Date().toISOString()
  },
  {
    id: "sensor-pole-1",
    name: "عقدة عمود الإنارة الذكية رقم 305 - حي المطار والجامعة",
    type: SensorType.DUAL_PURPOSE_ENVIRONMENTAL_NODE,
    latitude: 27.5610,
    longitude: 41.7240,
    status: "active",
    lastReading: {
      timestamp: new Date().toISOString(),
      temperature: 43.5,
      humidity: 10,
      fillLevel: 0,
      battery: 100,
      signal: 81
    },
    history: [
      { timestamp: "2026-07-18T06:00:00Z", temperature: 29.5, humidity: 19 },
      { timestamp: "2026-07-18T09:00:00Z", temperature: 35.8, humidity: 15 },
      { timestamp: "2026-07-18T12:00:00Z", temperature: 41.9, humidity: 12 },
      { timestamp: "2026-07-18T15:00:00Z", temperature: 43.5, humidity: 10 }
    ],
    associatedAssetId: "asset-pole-1",
    createdAt: new Date().toISOString()
  },
  {
    id: "sensor-dec-1",
    name: "محطة مناخية مستقلة - النقرة بارك",
    type: SensorType.DEDICATED_CLIMATE,
    latitude: 27.4948,
    longitude: 41.6715,
    status: "active",
    lastReading: {
      timestamp: new Date().toISOString(),
      temperature: 42.1,
      humidity: 14,
      battery: 95,
      signal: 99
    },
    history: [
      { timestamp: "2026-07-18T06:00:00Z", temperature: 28.0, humidity: 24 },
      { timestamp: "2026-07-18T09:00:00Z", temperature: 34.0, humidity: 20 },
      { timestamp: "2026-07-18T12:00:00Z", temperature: 40.5, humidity: 16 },
      { timestamp: "2026-07-18T15:00:00Z", temperature: 42.1, humidity: 14 }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: "sensor-offline-1",
    name: "حساس مستقل بؤرة حي برزان الجنوبي",
    type: SensorType.DEDICATED_CLIMATE,
    latitude: 27.5150,
    longitude: 41.6895,
    status: "offline",
    history: [],
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_MUNICIPAL_ASSETS: MunicipalAsset[] = [
  { id: "asset-bin-1", name: "حاوية نفايات ذكية رقم 104", type: MunicipalAssetType.SMART_WASTE_CONTAINER, latitude: 27.5182, longitude: 41.6910, hasClimateSensor: true, sensorId: "sensor-bin-1" },
  { id: "asset-pole-1", name: "عمود إنارة ذكي رقم 305", type: MunicipalAssetType.SMART_LIGHT_POLE, latitude: 27.5610, longitude: 41.7240, hasClimateSensor: true, sensorId: "sensor-pole-1" },
  { id: "asset-bin-2", name: "حاوية نفايات ذكية رقم 105 (مرشح ترقية)", type: MunicipalAssetType.SMART_WASTE_CONTAINER, latitude: 27.5195, longitude: 41.6925, hasClimateSensor: false }
];

const DEFAULT_WATER_SOURCES: WaterSource[] = [
  { id: "water-treated", name: "المياه المعالجة الثلاثية لحائل", type: "treated", availableLiters: 10000000, usedLiters: 4200000, reservedLiters: 2000000 },
  { id: "water-well", name: "آبار مياه جوفية غير صالحة للشرب", type: "well", availableLiters: 5000000, usedLiters: 1500000, reservedLiters: 1000000 },
  { id: "water-rain", name: "نظام حصاد مياه الأمطار بالسدود والوديان", type: "rain_harvested", availableLiters: 3000000, usedLiters: 800000, reservedLiters: 1200000 }
];

const DEFAULT_SPECIES: TreeSpecies[] = [
  { nameAr: "السدر البلدي (Ziziphus spina-christi)", nameEn: "Sidr (Ziziphus spina-christi)", canopyDiameterMeters: 8, shadePotentialPercent: 85, droughtTolerance: "high", suitabilityScoreForHail: 95, waterPerSqmShadeLiters: 120 },
  { nameAr: "الطلح النجدي (Acacia gerrardii)", nameEn: "Talh (Acacia gerrardii)", canopyDiameterMeters: 7, shadePotentialPercent: 75, droughtTolerance: "high", suitabilityScoreForHail: 92, waterPerSqmShadeLiters: 110 },
  { nameAr: "الغاف الرمادي (Prosopis cineraria)", nameEn: "Ghaf (Prosopis cineraria)", canopyDiameterMeters: 9, shadePotentialPercent: 80, droughtTolerance: "high", suitabilityScoreForHail: 90, waterPerSqmShadeLiters: 95 },
  { nameAr: "النيم (Azadirachta indica)", nameEn: "Neem (Azadirachta indica)", canopyDiameterMeters: 10, shadePotentialPercent: 90, droughtTolerance: "medium", suitabilityScoreForHail: 85, waterPerSqmShadeLiters: 150 }
];

const DEFAULT_CLIMATE_MEMORY: ClimateMemoryRecord[] = [
  {
    id: "record-1",
    interventionType: "التظليل النباتي الكثيف + أرصفة باردة",
    district: "حي برزان",
    treeSpecies: ["السدر البلدي", "الطلح النجدي"],
    waterUsedLiters: 1500000,
    costSar: 420000,
    survivalRatePercent: 94,
    shadeAreaSqm: 1800,
    coolingImpactDegrees: 4.2,
    contractorName: "شركة الشمال للمقاولات الزراعية",
    durationDays: 120,
    createdAt: "2025-05-10T12:00:00Z"
  }
];

const DEFAULT_PROJECTS: Project[] = [
  {
    id: "project-1",
    name: "مشروع إعادة تأهيل وتظليل واحة حي برزان التاريخي",
    code: "PRJ-BRZN-2026",
    description: "تخفيض درجة حرارة حي برزان التجاري بمقدار 4 درجات مئوية من خلال تظليل المشايات، استخدام إسفلت عاكس للحرارة، وزراعة 500 شجرة سدر بلدي ذات استهلاك ري مثالي متصل بحساسات الرطوبة الأرضية الذكية.",
    district: "حي برزان",
    gps: { lat: 27.5185, lng: 41.6912 },
    boundary: [
      { lat: 27.5200, lng: 41.6890 },
      { lat: 27.5200, lng: 41.6930 },
      { lat: 27.5170, lng: 41.6930 },
      { lat: 27.5170, lng: 41.6890 }
    ],
    hotspotId: "hotspot-1",
    interventionType: "أرصفة عاكسة وأشجار السدر والظل مع ري ذكي بمياه معالجة",
    budget: 2500000,
    waterAllocation: 2500000,
    startDate: "2026-08-01",
    endDate: "2026-12-31",
    governmentOwnerId: "user-gov",
    operatorId: "user-operator",
    contractorId: "org-contractor",
    projectManagerId: "user-gov",
    controlZoneDistrict: "حي برزان الشرقي (غير معالج للقياس والتحكم)",
    status: ProjectStatus.APPROVED,
    tasks: [
      { id: "task-1", title: "مراجعة واعتماد المخطط التفصيلي للري وحصاد المياه", status: "done" },
      { id: "task-2", title: "تطهير المواقع وحفر أحواض الأشجار المقاومة للجفاف", status: "in_progress" },
      { id: "task-3", title: "تثبيت طلاء الأسفلت البارد العاكس للإشعاع", status: "todo" },
      { id: "task-4", title: "تركيب العقد الذكية للحاويات المرقاة بيئياً", status: "todo" }
    ],
    reports: [
      {
        id: "rep-1",
        title: "التقرير الأسبوعي الأول لأعمال حفر أحواض السدر",
        type: "weekly",
        content: "تم الانتهاء من تخطيط وحفر أول 80 حوض شجري وتوصيل تمديدات الري الرئيسية وتجربتها مع مجسات رطوبة التربة المؤقتة. الأمور تسير وفق الجدول الزمني المعتمد وبدون عوائق ميدانية.",
        waterUsedLiters: 120000,
        treesPlanted: 0,
        uploadedBy: "المهندس الميداني (مقاول)",
        createdAt: "2026-07-15T09:00:00Z",
        photos: ["https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&q=80&w=400"],
        gps: { lat: 27.5186, lng: 41.6911 }
      }
    ],
    documents: [
      { id: "doc-1", name: "مخطط التظليل الهيدروليكي والري لحي برزان.pdf", url: "#", type: "pdf", createdAt: "2026-07-10T10:00:00Z" }
    ],
    quotes: [
      { id: "quote-1", amount: 2450000, details: "عرض متكامل لزراعة 500 شجرة سدر وتثبيت طلاء بارد عاكس بمساحة 5000 م2 مع تركيب العقد البيئية المرقاة للحاويات الذكية.", submittedBy: "شركة الشمال للمقاولات الزراعية", status: "approved", createdAt: "2026-07-08T11:00:00Z" }
    ],
    invoices: [],
    requests: [],
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_TREES: Tree[] = [
  {
    id: "tree-1",
    qrCode: "HL-SIDR-0001",
    species: "السدر البلدي",
    approxAgeYears: 3,
    plantingDate: "2026-07-01",
    projectId: "project-1",
    latitude: 27.5186,
    longitude: 41.6911,
    status: "healthy",
    soilMoisturePercent: 42,
    waterConsumptionLiters: 450,
    lastIrrigated: new Date().toISOString(),
    photoUrl: "https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&q=80&w=400",
    healthTimeline: [
      { date: "2026-07-01", status: "healthy", notes: "تم الغرس وربطه بأنبوب ري ذكي ذو كفاءة مع تغطية جذوره بالنشارة العضوية." }
    ]
  }
];

const DEFAULT_AUDIT_LOGS: AuditLog[] = [
  {
    id: "audit-1",
    userId: "user-gov",
    userEmail: "A2@a.com",
    userFullName: "سعادة الدكتور فهد الشمري",
    userRole: "government_admin",
    organizationName: "أمانة منطقة حائل",
    action: "الموافقة على سيناريو التدخل المناخي لحي برزان",
    entityType: "project",
    entityId: "project-1",
    details: "تم اعتماد سيناريو 'الغطاء الأخضر والأسطح الباردة مع تفعيل عقد الحاويات المرقاة بيئياً' بميزانية 2.5 مليون ريال واستخدام مياه معالجة ثلاثية.",
    timestamp: new Date().toISOString()
  }
];

const DEFAULT_SECURITY_EVENTS: SecurityEvent[] = [
  {
    id: "sec-1",
    severity: "low",
    event: "تسجيل دخول ناجح للجهة التشغيلية",
    details: "المستخدم A1@a.com قام بالدخول الآمن إلى مركز القيادة المناخي.",
    timestamp: new Date().toISOString()
  }
];

export class LocalDatabase {
  private static data: DatabaseSchema | null = null;

  public static initialize() {
    if (this.data) return;

    if (fs.existsSync(DB_PATH)) {
      try {
        const raw = fs.readFileSync(DB_PATH, "utf8");
        this.data = JSON.parse(raw);
        return;
      } catch (err) {
        console.error("Failed to read persistent database, regenerating default data.", err);
      }
    }

    // fallback to default
    this.data = {
      users: DEFAULT_USERS,
      organizations: DEFAULT_ORGANIZATIONS,
      projects: DEFAULT_PROJECTS,
      hotspots: DEFAULT_HOTSPOTS,
      sensors: DEFAULT_SENSORS,
      municipalAssets: DEFAULT_MUNICIPAL_ASSETS,
      accountRequests: [],
      waterSources: DEFAULT_WATER_SOURCES,
      trees: DEFAULT_TREES,
      treeSpecies: DEFAULT_SPECIES,
      climateMemory: DEFAULT_CLIMATE_MEMORY,
      auditLogs: DEFAULT_AUDIT_LOGS,
      securityEvents: DEFAULT_SECURITY_EVENTS
    };
    this.save();
  }

  private static save() {
    if (!this.data) return;
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(this.data, null, 2), "utf8");
    } catch (err) {
      console.error("Failed to save database to file", err);
    }
  }

  // Getters
  public static getUsers(): User[] {
    this.initialize();
    return this.data!.users;
  }

  public static getOrganizations(): Organization[] {
    this.initialize();
    return this.data!.organizations;
  }

  public static getProjects(): Project[] {
    this.initialize();
    return this.data!.projects;
  }

  public static getHotspots(): Hotspot[] {
    this.initialize();
    return this.data!.hotspots;
  }

  public static getSensors(): Sensor[] {
    this.initialize();
    return this.data!.sensors;
  }

  public static getMunicipalAssets(): MunicipalAsset[] {
    this.initialize();
    return this.data!.municipalAssets;
  }

  public static getAccountRequests(): EmployeeAccountRequest[] {
    this.initialize();
    return this.data!.accountRequests;
  }

  public static getWaterSources(): WaterSource[] {
    this.initialize();
    return this.data!.waterSources;
  }

  public static getTrees(): Tree[] {
    this.initialize();
    return this.data!.trees;
  }

  public static getTreeSpecies(): TreeSpecies[] {
    this.initialize();
    return this.data!.treeSpecies;
  }

  public static getClimateMemory(): ClimateMemoryRecord[] {
    this.initialize();
    return this.data!.climateMemory;
  }

  public static getAuditLogs(): AuditLog[] {
    this.initialize();
    return this.data!.auditLogs;
  }

  public static getSecurityEvents(): SecurityEvent[] {
    this.initialize();
    return this.data!.securityEvents;
  }

  // Setters / Pushers with automatic save
  public static addUser(user: User) {
    this.initialize();
    this.data!.users.push(user);
    this.save();
  }

  public static addOrganization(org: Organization) {
    this.initialize();
    this.data!.organizations.push(org);
    this.save();
  }

  public static addProject(project: Project) {
    this.initialize();
    this.data!.projects.push(project);
    this.save();
  }

  public static updateProject(id: string, updated: Partial<Project>) {
    this.initialize();
    const idx = this.data!.projects.findIndex(p => p.id === id);
    if (idx !== -1) {
      this.data!.projects[idx] = { ...this.data!.projects[idx], ...updated };
      this.save();
    }
  }

  public static updateHotspot(id: string, updated: Partial<Hotspot>) {
    this.initialize();
    const idx = this.data!.hotspots.findIndex(h => h.id === id);
    if (idx !== -1) {
      this.data!.hotspots[idx] = { ...this.data!.hotspots[idx], ...updated };
      this.save();
    }
  }

  public static addSensorReading(sensorId: string, temp: number, hum: number, fill?: number) {
    this.initialize();
    const sensor = this.data!.sensors.find(s => s.id === sensorId);
    if (sensor) {
      const now = new Date().toISOString();
      sensor.status = "active";
      sensor.lastReading = {
        timestamp: now,
        temperature: temp,
        humidity: hum,
        fillLevel: fill ?? sensor.lastReading?.fillLevel,
        battery: sensor.lastReading?.battery ?? 90,
        signal: sensor.lastReading?.signal ?? 85
      };
      sensor.history.push({
        timestamp: now,
        temperature: temp,
        humidity: hum,
        fillLevel: fill
      });
      // Limit history to 20
      if (sensor.history.length > 20) {
        sensor.history.shift();
      }
      this.save();
    }
  }

  public static addAccountRequest(req: EmployeeAccountRequest) {
    this.initialize();
    this.data!.accountRequests.push(req);
    this.save();
  }

  public static updateAccountRequest(id: string, status: "approved" | "rejected", reviewer: string) {
    this.initialize();
    const req = this.data!.accountRequests.find(r => r.id === id);
    if (req) {
      req.status = status;
      req.reviewedBy = reviewer;
      req.reviewedAt = new Date().toISOString();

      if (status === "approved") {
        // Automatically create a new ACTIVE user based on approval
        const newUser: User = {
          id: `user-emp-${Math.random().toString(36).substr(2, 9)}`,
          email: req.email,
          fullName: req.fullName,
          mobile: req.mobile,
          organizationId: req.contractorId,
          organizationName: req.contractorName,
          role: req.requestedRole,
          status: UserStatus.ACTIVE,
          createdAt: new Date().toISOString()
        };
        this.data!.users.push(newUser);
      }
      this.save();
    }
  }

  public static updateWaterSource(id: string, updated: Partial<WaterSource>) {
    this.initialize();
    const source = this.data!.waterSources.find(w => w.id === id);
    if (source) {
      Object.assign(source, updated);
      this.save();
    }
  }

  public static addTree(tree: Tree) {
    this.initialize();
    this.data!.trees.push(tree);
    this.save();
  }

  public static updateTree(id: string, updated: Partial<Tree>) {
    this.initialize();
    const idx = this.data!.trees.findIndex(t => t.id === id);
    if (idx !== -1) {
      this.data!.trees[idx] = { ...this.data!.trees[idx], ...updated };
      this.save();
    }
  }

  public static addClimateMemory(rec: ClimateMemoryRecord) {
    this.initialize();
    this.data!.climateMemory.push(rec);
    this.save();
  }

  public static addAuditLog(log: AuditLog) {
    this.initialize();
    this.data!.auditLogs.push(log);
    this.save();
  }

  public static addSecurityEvent(evt: SecurityEvent) {
    this.initialize();
    this.data!.securityEvents.push(evt);
    this.save();
  }
}
