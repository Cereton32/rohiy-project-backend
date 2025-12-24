import Lead from "../Models/lead.js";
import { catchAsyncError } from "../Middlewares/catchAsyncError.js";
import errorhandler from "../Utils/errorhandler.js";

/* ======================================================
   🔧 Helpers
====================================================== */

const normalizeEmail = (v) =>
  typeof v === "string" ? v.trim().toLowerCase() : null;

const normalizePhone = (v) => {
  if (typeof v !== "string") return null;
  const d = v.replace(/\D/g, "");
  return d.length >= 10 ? d.slice(-10) : null;
};

const extractContactInfo = (attributes = {}) => {
  let email = null;
  let phone = null;

  for (const key of Object.keys(attributes)) {
    const k = key.toLowerCase();
    if (k.includes("email")) email = normalizeEmail(attributes[key]);
    if (k.includes("phone") || k.includes("mobile") || k.includes("number")) {
      phone = normalizePhone(attributes[key]);
    }
  }
  return { email, phone };
};

const isDuplicate = (a, b) =>
  (a.email && b.email && a.email === b.email) ||
  (a.phone && b.phone && a.phone === b.phone);

/* ======================================================
   ➕ CREATE BULK LEADS (🔥 BOTH SIDES FIXED)
====================================================== */
export const createLeadsBulk = catchAsyncError(async (req, res, next) => {
  console.log("\n🟢 BULK CREATE START");

  const { leads } = req.body;
  if (!Array.isArray(leads) || leads.length === 0) {
    return next(new errorhandler("Leads array is required", 400));
  }

  // 1️⃣ Load DB leads
  const dbLeads = await Lead.findAll();
  console.log(`📊 DB leads: ${dbLeads.length}`);

  // Keep ALL references for comparison
  const comparePool = dbLeads.map((l) => ({
    type: "db",
    ref: l,
    contact: extractContactInfo(l.attributes),
  }));

  const bulkLeads = [];

  // 2️⃣ Process incoming leads
  for (let i = 0; i < leads.length; i++) {
    const input = leads[i];
    console.log(`➡️ Processing #${i + 1}: ${input.leadName}`);

    if (!input.leadName) {
      throw new errorhandler("Each lead must have leadName", 400);
    }

    const contact = extractContactInfo(input.attributes);
    let isRepeated = false;

    // 3️⃣ Compare with EVERYTHING (DB + earlier bulk)
    for (const item of comparePool) {
      if (isDuplicate(contact, item.contact)) {
        console.log(
          "🔥 DUPLICATE FOUND with:",
          item.ref.leadName || "(bulk item)"
        );

        isRepeated = true;

        // 🔁 Mark EXISTING side
        if (!item.ref.isRepeated) {
          item.ref.isRepeated = true;

          // save only DB models
          if (item.type === "db") {
            await item.ref.save();
          }
        }
      }
    }

    // 4️⃣ Create new bulk object
    const newBulkLead = {
      leadName: input.leadName,
      attributes: input.attributes || {},
      isRepeated,
    };

    bulkLeads.push(newBulkLead);

    // 5️⃣ Add THIS lead to comparison pool (🔥 critical fix)
    comparePool.push({
      type: "bulk",
      ref: newBulkLead,
      contact,
    });

    console.log("📌 isRepeated =", isRepeated);
  }

  // 6️⃣ Save bulk leads
  const created = await Lead.bulkCreate(bulkLeads);

  console.log("✅ Bulk created:", created.length);
  console.log("🟢 BULK CREATE END\n");

  res.status(201).json({
    success: true,
    count: created.length,
    data: created,
  });
});

/* ======================================================
   ➕ CREATE SINGLE LEAD (ALSO BOTH SIDES)
====================================================== */
export const createLead = catchAsyncError(async (req, res, next) => {
  console.log("\n🟢 CREATE SINGLE LEAD");

  const { leadName, attributes } = req.body;
  if (!leadName) {
    return next(new errorhandler("Lead name is required", 400));
  }

  const incoming = extractContactInfo(attributes);
  let isRepeated = false;

  const dbLeads = await Lead.findAll();

  for (const dbLead of dbLeads) {
    const dbContact = extractContactInfo(dbLead.attributes);

    if (isDuplicate(incoming, dbContact)) {
      console.log("🔥 DUPLICATE FOUND with:", dbLead.leadName);

      isRepeated = true;

      if (!dbLead.isRepeated) {
        dbLead.isRepeated = true;
        await dbLead.save();
      }
    }
  }

  const lead = await Lead.create({
    leadName,
    attributes: attributes || {},
    isRepeated,
  });

  res.status(201).json({ success: true, data: lead });
});

/* ======================================================
   ❌ DELETE / UPDATE / FETCH (unchanged)
====================================================== */

export const deleteLead = catchAsyncError(async (req, res, next) => {
  const lead = await Lead.findByPk(req.params.leadId);
  if (!lead) return next(new errorhandler("Lead not found", 404));
  await lead.destroy();
  res.json({ success: true });
});

export const deleteAllLeads = catchAsyncError(async () => {
  await Lead.destroy({ where: {}, truncate: true });
});

export const markPriority = catchAsyncError(async (req, res, next) => {
  const lead = await Lead.findByPk(req.params.leadId);
  if (!lead) return next(new errorhandler("Lead not found", 404));
  lead.isPriority = true;
  await lead.save();
  res.json({ success: true, data: lead });
});

export const unmarkPriority = catchAsyncError(async (req, res, next) => {
  const lead = await Lead.findByPk(req.params.leadId);
  if (!lead) return next(new errorhandler("Lead not found", 404));
  lead.isPriority = false;
  await lead.save();
  res.json({ success: true, data: lead });
});

export const updateLeadStatus = catchAsyncError(async (req, res, next) => {
  const lead = await Lead.findByPk(req.params.leadId);
  if (!lead) return next(new errorhandler("Lead not found", 404));
  lead.leadStatus = req.body.leadStatus;
  await lead.save();
  res.json({ success: true, data: lead });
});

export const getAllLeads = catchAsyncError(async (req, res) => {
  const leads = await Lead.findAll({ order: [["createdAt", "DESC"]] });
  res.json({ success: true, data: leads });
});

export const getLeadById = catchAsyncError(async (req, res, next) => {
  const lead = await Lead.findByPk(req.params.leadId);
  if (!lead) return next(new errorhandler("Lead not found", 404));
  res.json({ success: true, data: lead });
});
