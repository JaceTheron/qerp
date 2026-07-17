import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function daysFromNow(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

async function main() {
  console.log("Seeding QERP database…");

  // Clean (order matters due to FKs)
  await prisma.auditLog.deleteMany();
  await prisma.qualityCheck.deleteMany();
  await prisma.batchRecord.deleteMany();
  await prisma.workOrderConsumption.deleteMany();
  await prisma.salesOrderLine.deleteMany();
  await prisma.salesOrder.deleteMany();
  await prisma.purchaseOrderLine.deleteMany();
  await prisma.purchaseOrder.deleteMany();
  await prisma.lot.deleteMany();
  await prisma.workOrder.deleteMany();
  await prisma.bomLine.deleteMany();
  await prisma.item.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.customer.deleteMany();

  // ---------------------------------------------------------------------
  // Suppliers (approved vendor list)
  // ---------------------------------------------------------------------
  const saintGobain = await prisma.supplier.create({
    data: {
      code: "SUP-SGO",
      name: "Saint-Gobain Life Sciences",
      contactEmail: "orders@sgls.example.com",
      phone: "+1-508-000-1001",
      address: "Portage, MI, USA",
      approved: true,
      qualityRating: "A",
    },
  });
  const paLL = await prisma.supplier.create({
    data: {
      code: "SUP-PAL",
      name: "Pall Biotech",
      contactEmail: "supply@pall.example.com",
      phone: "+1-516-000-1002",
      address: "Port Washington, NY, USA",
      approved: true,
      qualityRating: "A",
    },
  });
  const cytiva = await prisma.supplier.create({
    data: {
      code: "SUP-CYT",
      name: "Cytiva",
      contactEmail: "sales@cytiva.example.com",
      phone: "+46-000-1003",
      address: "Uppsala, Sweden",
      approved: true,
      qualityRating: "B",
    },
  });
  const sensorTech = await prisma.supplier.create({
    data: {
      code: "SUP-SEN",
      name: "PendoTECH Sensors",
      contactEmail: "orders@pendotech.example.com",
      approved: false,
      qualityRating: "B",
    },
  });

  // ---------------------------------------------------------------------
  // Components & raw materials
  // ---------------------------------------------------------------------
  const siliconeTubing = await prisma.item.create({
    data: {
      sku: "CMP-TUB-SIL-0375",
      name: 'Platinum-Cured Silicone Tubing 3/8" ID',
      description: "USP Class VI platinum-cured silicone tubing, 3/8in ID x 5/8in OD",
      type: "COMPONENT",
      uom: "M",
      category: "Tubing",
      singleUse: true,
      sterile: false,
      sterilizationMethod: "NONE",
      shelfLifeDays: 1095,
      reorderPoint: 100,
      standardCost: 12.5,
      preferredSupplierId: saintGobain.id,
    },
  });
  const cFlexTubing = await prisma.item.create({
    data: {
      sku: "CMP-TUB-CFX-0250",
      name: 'C-Flex Tubing 1/4" ID (weldable)',
      description: "Aseptic weldable/sealable thermoplastic tubing, 1/4in ID",
      type: "COMPONENT",
      uom: "M",
      category: "Tubing",
      reorderPoint: 80,
      standardCost: 9.75,
      preferredSupplierId: saintGobain.id,
    },
  });
  const triClamp = await prisma.item.create({
    data: {
      sku: "CMP-CON-TC-050",
      name: 'Tri-Clamp Sanitary Connector 1/2"',
      description: "316L / polymer sanitary tri-clamp connector, gamma compatible",
      type: "COMPONENT",
      uom: "EA",
      category: "Connector",
      reorderPoint: 200,
      standardCost: 3.2,
      preferredSupplierId: cytiva.id,
    },
  });
  const asepticConn = await prisma.item.create({
    data: {
      sku: "CMP-CON-ASP-025",
      name: "Aseptic Connector (Kleenpak-style)",
      description: "Genderless sterile aseptic connector for single-use assemblies",
      type: "COMPONENT",
      uom: "EA",
      category: "Connector",
      reorderPoint: 150,
      standardCost: 18.9,
      preferredSupplierId: paLL.id,
    },
  });
  const filter02 = await prisma.item.create({
    data: {
      sku: "CMP-FLT-02-SG",
      name: "Sterilizing-Grade Filter 0.2 µm (PES)",
      description: "0.2 micron sterilizing grade PES capsule filter",
      type: "COMPONENT",
      uom: "EA",
      category: "Filter",
      reorderPoint: 60,
      standardCost: 145.0,
      preferredSupplierId: paLL.id,
    },
  });
  const bag2D50 = await prisma.item.create({
    data: {
      sku: "CMP-BAG-2D-50L",
      name: "2D Single-Use Bioprocess Bag 50 L",
      description: "Multilayer film 2D bag chamber, 50 L, ports for tubing",
      type: "COMPONENT",
      uom: "EA",
      category: "Bag",
      reorderPoint: 40,
      standardCost: 82.0,
      preferredSupplierId: cytiva.id,
    },
  });
  const pinchClamp = await prisma.item.create({
    data: {
      sku: "CMP-CLP-PIN-0375",
      name: 'Pinch Clamp 3/8"',
      description: "Polymer pinch clamp for tubing flow control",
      type: "COMPONENT",
      uom: "EA",
      category: "Clamp",
      reorderPoint: 300,
      standardCost: 0.45,
      preferredSupplierId: saintGobain.id,
    },
  });
  const pressureSensor = await prisma.item.create({
    data: {
      sku: "CMP-SEN-PRS-SU",
      name: "Single-Use Pressure Sensor",
      description: "Gamma-stable inline single-use pressure sensor",
      type: "COMPONENT",
      uom: "EA",
      category: "Sensor",
      reorderPoint: 50,
      standardCost: 61.0,
      preferredSupplierId: sensorTech.id,
    },
  });

  const components = [
    siliconeTubing,
    cFlexTubing,
    triClamp,
    asepticConn,
    filter02,
    bag2D50,
    pinchClamp,
    pressureSensor,
  ];

  // ---------------------------------------------------------------------
  // Assemblies (finished single-use assemblies) + BOM
  // ---------------------------------------------------------------------
  const bufferTransfer = await prisma.item.create({
    data: {
      sku: "ASM-BTA-50L",
      name: "Buffer Transfer Assembly 50 L (gamma sterile)",
      description:
        "Pre-assembled single-use buffer/media transfer set: bag, filter, tubing, connectors. Gamma irradiated, sterile.",
      type: "ASSEMBLY",
      uom: "EA",
      category: "Manifold",
      singleUse: true,
      sterile: true,
      sterilizationMethod: "GAMMA",
      shelfLifeDays: 730,
      reorderPoint: 10,
      standardCost: 410.0,
    },
  });
  const filtrationAssembly = await prisma.item.create({
    data: {
      sku: "ASM-FLT-DUAL",
      name: "Dual-Filter Filtration Assembly (gamma sterile)",
      description:
        "Redundant 0.2 µm sterilizing filtration assembly with pressure monitoring.",
      type: "ASSEMBLY",
      uom: "EA",
      category: "Manifold",
      singleUse: true,
      sterile: true,
      sterilizationMethod: "GAMMA",
      shelfLifeDays: 730,
      reorderPoint: 8,
      standardCost: 520.0,
    },
  });

  // BOM: Buffer Transfer Assembly
  const btaBom: [string, number, number][] = [
    [bag2D50.id, 1, 1],
    [filter02.id, 1, 2],
    [siliconeTubing.id, 3, 3],
    [asepticConn.id, 2, 4],
    [triClamp.id, 4, 5],
    [pinchClamp.id, 3, 6],
  ];
  for (const [componentId, quantity, position] of btaBom) {
    await prisma.bomLine.create({
      data: { parentId: bufferTransfer.id, componentId, quantity, position },
    });
  }

  // BOM: Dual-Filter Filtration Assembly
  const fltBom: [string, number, number][] = [
    [filter02.id, 2, 1],
    [cFlexTubing.id, 4, 2],
    [pressureSensor.id, 2, 3],
    [triClamp.id, 6, 4],
    [asepticConn.id, 2, 5],
    [pinchClamp.id, 4, 6],
  ];
  for (const [componentId, quantity, position] of fltBom) {
    await prisma.bomLine.create({
      data: { parentId: filtrationAssembly.id, componentId, quantity, position },
    });
  }

  // ---------------------------------------------------------------------
  // Incoming component lots (traceable, mostly released)
  // ---------------------------------------------------------------------
  const lotByItem: Record<string, string> = {};
  let lotSeq = 1000;
  for (const c of components) {
    const status = c.id === pressureSensor.id ? "QUARANTINE" : "AVAILABLE";
    const lot = await prisma.lot.create({
      data: {
        lotNumber: `L-${lotSeq++}`,
        itemId: c.id,
        quantity: 500,
        location: status === "QUARANTINE" ? "QUARANTINE" : "WH-A",
        status,
        supplierLot: `V${Math.floor(Math.random() * 90000 + 10000)}`,
        sterile: c.sterile,
        expiryDate: c.shelfLifeDays ? daysFromNow(c.shelfLifeDays) : null,
        receivedDate: daysFromNow(-30),
      },
    });
    lotByItem[c.id] = lot.id;
  }

  // A second, low lot to trigger low-stock alerting on filters
  await prisma.lot.create({
    data: {
      lotNumber: `L-${lotSeq++}`,
      itemId: filter02.id,
      quantity: 5,
      location: "WH-A",
      status: "AVAILABLE",
      supplierLot: "V51234",
      expiryDate: daysFromNow(400),
      receivedDate: daysFromNow(-5),
    },
  });

  // ---------------------------------------------------------------------
  // Completed work order with genealogy + released batch record
  // ---------------------------------------------------------------------
  const wo1 = await prisma.workOrder.create({
    data: {
      number: "WO-2401",
      itemId: bufferTransfer.id,
      quantity: 25,
      status: "COMPLETED",
      priority: "HIGH",
      dueDate: daysFromNow(-2),
      startedAt: daysFromNow(-6),
      completedAt: daysFromNow(-3),
      notes: "Campaign build for CustomerA buffer prep suite.",
    },
  });
  // consume components per BOM
  for (const [componentId, quantity] of btaBom) {
    await prisma.workOrderConsumption.create({
      data: {
        workOrderId: wo1.id,
        lotId: lotByItem[componentId],
        quantity: quantity * 25,
      },
    });
  }
  // output lot (released)
  const wo1Lot = await prisma.lot.create({
    data: {
      lotNumber: "L-FG-2401",
      itemId: bufferTransfer.id,
      quantity: 25,
      location: "FG-STORE",
      status: "RELEASED",
      sterile: true,
      producedByWorkOrderId: wo1.id,
      expiryDate: daysFromNow(700),
      receivedDate: daysFromNow(-3),
    },
  });
  const br1 = await prisma.batchRecord.create({
    data: {
      number: "BR-2401",
      workOrderId: wo1.id,
      lotId: wo1Lot.id,
      disposition: "RELEASED",
      reviewedBy: "qa.reviewer",
      approvedBy: "qa.manager",
      reviewedAt: daysFromNow(-3),
      comments: "All acceptance criteria met. Released for distribution.",
    },
  });
  await prisma.qualityCheck.createMany({
    data: [
      {
        batchRecordId: br1.id,
        name: "Visual / Assembly Inspection",
        specification: "No defects, correct configuration per drawing",
        result: "Conforms",
        outcome: "PASS",
        performedBy: "qc.tech1",
        performedAt: daysFromNow(-4),
      },
      {
        batchRecordId: br1.id,
        name: "Filter Integrity (Bubble Point)",
        specification: ">= 50 psi",
        result: "54 psi",
        outcome: "PASS",
        performedBy: "qc.tech2",
        performedAt: daysFromNow(-4),
      },
      {
        batchRecordId: br1.id,
        name: "Sterility (post-gamma)",
        specification: "No growth",
        result: "No growth",
        outcome: "PASS",
        performedBy: "micro.lab",
        performedAt: daysFromNow(-3),
      },
    ],
  });

  // ---------------------------------------------------------------------
  // In-progress work order with open batch record
  // ---------------------------------------------------------------------
  const wo2 = await prisma.workOrder.create({
    data: {
      number: "WO-2402",
      itemId: filtrationAssembly.id,
      quantity: 15,
      status: "IN_PROGRESS",
      priority: "NORMAL",
      dueDate: daysFromNow(5),
      startedAt: daysFromNow(-1),
      notes: "Awaiting pressure sensor lot release from QC.",
    },
  });
  const wo2Lot = await prisma.lot.create({
    data: {
      lotNumber: "L-FG-2402",
      itemId: filtrationAssembly.id,
      quantity: 15,
      location: "QUARANTINE",
      status: "QUARANTINE",
      sterile: false,
      producedByWorkOrderId: wo2.id,
      receivedDate: daysFromNow(-1),
    },
  });
  const br2 = await prisma.batchRecord.create({
    data: {
      number: "BR-2402",
      workOrderId: wo2.id,
      lotId: wo2Lot.id,
      disposition: "IN_REVIEW",
      comments: "Pending gamma sterilization and sterility results.",
    },
  });
  await prisma.qualityCheck.createMany({
    data: [
      {
        batchRecordId: br2.id,
        name: "Visual / Assembly Inspection",
        specification: "No defects, correct configuration per drawing",
        result: "Conforms",
        outcome: "PASS",
        performedBy: "qc.tech1",
        performedAt: daysFromNow(-1),
      },
      {
        batchRecordId: br2.id,
        name: "Filter Integrity (Bubble Point)",
        specification: ">= 50 psi",
        outcome: "PENDING",
      },
      {
        batchRecordId: br2.id,
        name: "Sterility (post-gamma)",
        specification: "No growth",
        outcome: "PENDING",
      },
    ],
  });

  // A planned WO
  await prisma.workOrder.create({
    data: {
      number: "WO-2403",
      itemId: bufferTransfer.id,
      quantity: 40,
      status: "PLANNED",
      priority: "NORMAL",
      dueDate: daysFromNow(14),
    },
  });

  // ---------------------------------------------------------------------
  // Customers & sales orders
  // ---------------------------------------------------------------------
  const custA = await prisma.customer.create({
    data: {
      code: "CUST-NOVO",
      name: "NovaBio Therapeutics",
      contactEmail: "procurement@novabio.example.com",
      address: "Cambridge, MA, USA",
    },
  });
  const custB = await prisma.customer.create({
    data: {
      code: "CUST-BIOG",
      name: "BioGen Process Sciences",
      contactEmail: "supplychain@biogenps.example.com",
      address: "Research Triangle Park, NC, USA",
    },
  });

  const so1 = await prisma.salesOrder.create({
    data: {
      number: "SO-5001",
      customerId: custA.id,
      status: "IN_PRODUCTION",
      requiredDate: daysFromNow(10),
      notes: "Q3 buffer prep campaign.",
    },
  });
  await prisma.salesOrderLine.create({
    data: {
      salesOrderId: so1.id,
      itemId: bufferTransfer.id,
      quantity: 25,
      shipped: 0,
      unitPrice: 615.0,
    },
  });
  const so2 = await prisma.salesOrder.create({
    data: {
      number: "SO-5002",
      customerId: custB.id,
      status: "CONFIRMED",
      requiredDate: daysFromNow(20),
    },
  });
  await prisma.salesOrderLine.createMany({
    data: [
      {
        salesOrderId: so2.id,
        itemId: filtrationAssembly.id,
        quantity: 15,
        unitPrice: 780.0,
      },
      {
        salesOrderId: so2.id,
        itemId: bufferTransfer.id,
        quantity: 10,
        unitPrice: 615.0,
      },
    ],
  });

  // ---------------------------------------------------------------------
  // Purchase orders
  // ---------------------------------------------------------------------
  const po1 = await prisma.purchaseOrder.create({
    data: {
      number: "PO-9001",
      supplierId: paLL.id,
      status: "ISSUED",
      expectedDate: daysFromNow(7),
      notes: "Replenish sterilizing filters (low stock).",
    },
  });
  await prisma.purchaseOrderLine.createMany({
    data: [
      {
        purchaseOrderId: po1.id,
        itemId: filter02.id,
        quantity: 100,
        received: 0,
        unitPrice: 145.0,
      },
      {
        purchaseOrderId: po1.id,
        itemId: asepticConn.id,
        quantity: 200,
        received: 0,
        unitPrice: 18.9,
      },
    ],
  });
  const po2 = await prisma.purchaseOrder.create({
    data: {
      number: "PO-9002",
      supplierId: saintGobain.id,
      status: "PARTIALLY_RECEIVED",
      expectedDate: daysFromNow(-1),
    },
  });
  await prisma.purchaseOrderLine.createMany({
    data: [
      {
        purchaseOrderId: po2.id,
        itemId: siliconeTubing.id,
        quantity: 300,
        received: 200,
        unitPrice: 12.5,
      },
      {
        purchaseOrderId: po2.id,
        itemId: pinchClamp.id,
        quantity: 1000,
        received: 1000,
        unitPrice: 0.45,
      },
    ],
  });

  // ---------------------------------------------------------------------
  // Audit trail
  // ---------------------------------------------------------------------
  await prisma.auditLog.createMany({
    data: [
      {
        actor: "qa.manager",
        action: "DISPOSITION",
        entityType: "BatchRecord",
        entityId: br1.id,
        summary: "BR-2401 dispositioned RELEASED (lot L-FG-2401).",
        createdAt: daysFromNow(-3),
      },
      {
        actor: "production.lead",
        action: "STATUS_CHANGE",
        entityType: "WorkOrder",
        entityId: wo1.id,
        summary: "WO-2401 moved IN_PROGRESS → COMPLETED.",
        createdAt: daysFromNow(-3),
      },
      {
        actor: "production.lead",
        action: "STATUS_CHANGE",
        entityType: "WorkOrder",
        entityId: wo2.id,
        summary: "WO-2402 released to production.",
        createdAt: daysFromNow(-1),
      },
      {
        actor: "buyer",
        action: "CREATE",
        entityType: "PurchaseOrder",
        entityId: po1.id,
        summary: "PO-9001 issued to Pall Biotech.",
        createdAt: daysFromNow(-2),
      },
      {
        actor: "warehouse",
        action: "STATUS_CHANGE",
        entityType: "Lot",
        entityId: lotByItem[pressureSensor.id],
        summary: "Sensor lot received into QUARANTINE pending QC.",
        createdAt: daysFromNow(-1),
      },
    ],
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
