import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { writeListingCopy } from "../src/lib/copywriter";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

const prisma = new PrismaClient();

const facts = [
  {
    key: "maple",
    address: "1842 Maple Ridge Drive",
    city: "Portland",
    state: "OR",
    postalCode: "97212",
    priceCents: 87500000,
    beds: 4,
    baths: 2.5,
    sqft: 2180,
    propertyType: "Craftsman",
    status: "active",
    neighborhood: "Laurelhurst",
    highlights: "Main-floor primary suite\nUpdated plumbing and a new water heater\nDetached garage with a workbench bay\nWalk to Laurelhurst Park",
    agent: "user",
    copy: "approved" as const,
    photos: [
      { room: "Exterior", caption: "Front porch and clipped hedge along Maple Ridge Drive", path: "/media/maple-exterior.svg", sortOrder: 1 },
      { room: "Kitchen", caption: "Oak island kitchen with a window over the sink", path: "/media/maple-kitchen.svg", sortOrder: 2 },
      { room: "Living room", caption: "Living room fireplace and built-in bookcases", path: "/media/maple-living.svg", sortOrder: 3 },
    ],
    open: { start: "2026-12-06T18:00:00.000Z", end: "2026-12-06T20:00:00.000Z", note: "Street parking on Maple Ridge. Shoes off in the entry." },
  },
  {
    key: "harbor",
    address: "90 Harbor Lane #1204",
    city: "Seattle",
    state: "WA",
    postalCode: "98101",
    priceCents: 64900000,
    beds: 2,
    baths: 2,
    sqft: 1040,
    propertyType: "Condo",
    status: "active",
    neighborhood: "Belltown",
    highlights: "Corner windows on the twelfth floor\nBuilding gym on level two\nOne assigned parking stall\nWalk to the waterfront",
    agent: "user",
    copy: "approved" as const,
    photos: [
      { room: "Living room", caption: "Corner living room with windows toward Elliott Bay", path: "/media/harbor-living.svg", sortOrder: 1 },
      { room: "Kitchen", caption: "Galley kitchen with white slab cabinets", path: "/media/harbor-kitchen.svg", sortOrder: 2 },
    ],
    open: { start: "2026-12-07T19:00:00.000Z", end: "2026-12-07T21:00:00.000Z", note: "Concierge will buzz visitors to 1204." },
  },
  {
    key: "cedar",
    address: "14 Cedar Court",
    city: "Austin",
    state: "TX",
    postalCode: "78704",
    priceCents: 72500000,
    beds: 3,
    baths: 2,
    sqft: 1680,
    propertyType: "Single family",
    status: "pending",
    neighborhood: "Travis Heights",
    highlights: "Fenced yard with a live oak\nKitchen refreshed in 2024\nAlley access to the garage",
    agent: "staff",
    copy: "draft" as const,
    photos: [
      { room: "Yard", caption: "Back yard fence and the live oak at the corner", path: "/media/cedar-yard.svg", sortOrder: 1 },
      { room: "Kitchen", caption: "Refreshed kitchen looking toward the yard door", path: "/media/cedar-kitchen.svg", sortOrder: 2 },
    ],
  },
  {
    key: "oak",
    address: "701 Oak Street",
    city: "Denver",
    state: "CO",
    postalCode: "80220",
    priceCents: 54000000,
    beds: 3,
    baths: 2.5,
    sqft: 1560,
    propertyType: "Townhouse",
    status: "draft",
    neighborhood: "Park Hill",
    highlights: "End unit with windows on three sides\nUnfinished basement with a rough-in bath\nTwo-car garage off the alley",
    agent: "user",
    copy: null,
    photos: [
      { room: "Exterior", caption: "End-unit townhouse front on Oak Street", path: "/media/oak-exterior.svg", sortOrder: 1 },
    ],
  },
  {
    key: "willow",
    address: "55 Willow Bend",
    city: "Chicago",
    state: "IL",
    postalCode: "60614",
    priceCents: 145000000,
    beds: 5,
    baths: 3.5,
    sqft: 3120,
    propertyType: "Single family",
    status: "sold",
    neighborhood: "Lincoln Park",
    highlights: "Roof deck with a gas line\nChef's kitchen with a 48-inch range\nTwo-car garage\nShort walk to Lincoln Park Zoo",
    agent: "staff",
    copy: "approved" as const,
    photos: [
      { room: "Living room", caption: "Front living room with the original mantel", path: "/media/willow-living.svg", sortOrder: 1 },
      { room: "Kitchen", caption: "Kitchen range wall and the island seating", path: "/media/willow-kitchen.svg", sortOrder: 2 },
    ],
  },
  {
    key: "pine",
    address: "220 Pinecrest Avenue",
    city: "Nashville",
    state: "TN",
    postalCode: "37212",
    priceCents: 61000000,
    beds: 3,
    baths: 2,
    sqft: 1425,
    propertyType: "Ranch",
    status: "active",
    neighborhood: "Hillsboro Village",
    highlights: "Single-level living with no interior stairs\nCovered front porch\nMature trees along the side yard\nWalk to the shops on 21st Avenue",
    agent: "user",
    copy: "approved" as const,
    photos: [
      { room: "Porch", caption: "Covered porch facing Pinecrest Avenue", path: "/media/pine-porch.svg", sortOrder: 1 },
      { room: "Kitchen", caption: "Ranch kitchen open to the dining bay", path: "/media/pine-kitchen.svg", sortOrder: 2 },
    ],
    open: { start: "2026-12-13T17:00:00.000Z", end: "2026-12-13T19:00:00.000Z", note: "Park in the driveway or along Pinecrest." },
  },
];

async function main() {
  await prisma.job.deleteMany();
  await prisma.photo.deleteMany();
  await prisma.openHouse.deleteMany();
  await prisma.listingCopy.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.user.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();

  const permissionRows = await Promise.all(
    PERMISSIONS.map((permission) =>
      prisma.permission.create({
        data: { key: permission.key, name: permission.name, description: permission.description },
      }),
    ),
  );
  const byKey = new Map(permissionRows.map((row) => [row.key, row.id]));

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full desk access, including roles and account deletion.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Brokers approve copy and edit listings. They cannot delete users or edit roles.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Agents manage their own listings, photo captions, and open houses.",
    },
  });

  const allKeys = PERMISSIONS.map((item) => item.key);
  const staffKeys = allKeys.filter((key) => !STAFF_EXCLUDED.includes(key));
  await prisma.rolePermission.createMany({
    data: [
      ...allKeys.map((key) => ({ roleId: adminRole.id, permissionId: byKey.get(key)! })),
      ...staffKeys.map((key) => ({ roleId: staffRole.id, permissionId: byKey.get(key)! })),
      ...USER_PERMISSIONS.map((key) => ({ roleId: userRole.id, permissionId: byKey.get(key)! })),
    ],
  });

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@listings.test",
      name: "Helena Brooks",
      passwordHash: adminHash,
      phone: "503-555-0142",
      brokerage: "Cedarline",
      roleId: adminRole.id,
    },
  });
  const staff = await prisma.user.create({
    data: {
      email: "staff@listings.test",
      name: "Marcus Hale",
      passwordHash: staffHash,
      phone: "512-555-0194",
      brokerage: "Field & Co.",
      roleId: staffRole.id,
    },
  });
  const agent = await prisma.user.create({
    data: {
      email: "user@listings.test",
      name: "Amina Rahman",
      passwordHash: userHash,
      phone: "206-555-0177",
      brokerage: "Northbank Realty",
      roleId: userRole.id,
    },
  });
  const owners = { admin, staff, user: agent };

  const created = new Map<string, { id: string; address: string }>();
  for (const row of facts) {
    const listing = await prisma.listing.create({
      data: {
        address: row.address,
        city: row.city,
        state: row.state,
        postalCode: row.postalCode,
        priceCents: row.priceCents,
        beds: row.beds,
        baths: row.baths,
        sqft: row.sqft,
        propertyType: row.propertyType,
        status: row.status,
        neighborhood: row.neighborhood,
        highlights: row.highlights,
        agentId: owners[row.agent as keyof typeof owners].id,
        photos: { create: row.photos },
        ...(row.open
          ? { openHouses: { create: { start: new Date(row.open.start), end: new Date(row.open.end), note: row.open.note } } }
          : {}),
      },
    });
    created.set(row.key, listing);
    if (row.copy) {
      const written = writeListingCopy(row);
      await prisma.listingCopy.create({
        data: {
          listingId: listing.id,
          headline: written.headline,
          body: written.body,
          status: row.copy,
        },
      });
    }
  }

  const oak = created.get("oak")!;
  const maple = created.get("maple")!;
  await prisma.job.create({
    data: {
      type: "LISTING_COPY",
      payload: JSON.stringify({ listingId: oak.id }),
      status: "pending",
      listingId: oak.id,
      createdById: agent.id,
      result: "",
    },
  });
  await prisma.job.create({
    data: {
      type: "LISTING_COPY",
      payload: JSON.stringify({ listingId: maple.id }),
      status: "completed",
      attempts: 1,
      result: "Drafted copy for 1842 Maple Ridge Drive during the initial seed. A broker later approved it.",
      listingId: maple.id,
      createdById: agent.id,
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: agent.id,
        listingId: maple.id,
        title: "Copy approved for 1842 Maple Ridge Drive",
        body: "The Laurelhurst description is approved and can show on the public listing while the status stays active.",
        read: false,
      },
      {
        userId: staff.id,
        listingId: created.get("cedar")!.id,
        title: "Draft waiting on 14 Cedar Court",
        body: "Travis Heights still has a draft description. Approve it from the copy queue when the facts look right.",
        read: false,
      },
    ],
  });

  await prisma.auditLog.createMany({
    data: [
      {
        actorId: admin.id,
        action: "seed.complete",
        entity: "Listing",
        entityId: null,
        detail: "Seeded six listings, roles, and the copywriter flag.",
      },
      {
        actorId: agent.id,
        action: "listing.copy_enqueue",
        entity: "Listing",
        entityId: oak.id,
        detail: "Queued a description for 701 Oak Street.",
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Jonah Ellis",
      email: "jonah.ellis@example.com",
      subject: "Laurelhurst open house",
      message: "Is the Maple Ridge open house still on for Sunday, and is street parking realistic if we arrive near 11?",
    },
  });

  await prisma.mediaAsset.createMany({
    data: [
      { name: "Maple exterior", path: "/media/maple-exterior.svg", mime: "image/svg+xml", note: "Craftsman front used on Maple Ridge." },
      { name: "Harbor living room", path: "/media/harbor-living.svg", mime: "image/svg+xml", note: "Corner windows for the Belltown condo." },
      { name: "Pine porch", path: "/media/pine-porch.svg", mime: "image/svg+xml", note: "Ranch porch for Pinecrest." },
    ],
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Cedarline" },
      { key: "supportEmail", value: "desk@cedarline.test" },
      { key: "deskName", value: "Listing desk" },
      { key: "copywriterEnabled", value: "true" },
    ],
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "write-the-listing-from-the-facts",
        title: "Write the listing from the facts on the file",
        excerpt: "A description that names the bed count, the baths, and the neighborhood is easier to defend than one that invents a lifestyle.",
        authorName: "Helena Brooks",
        published: true,
        publishedAt: new Date("2026-11-12T15:00:00.000Z"),
        content: [
          "Agents already collect the numbers a buyer will compare: bedrooms, bathrooms, living area, and the price. Cedarline treats those fields as the source of the public paragraph, not as a prompt for a looser story.",
          "The writer turns four bedrooms into “four bedrooms,” keeps a half bath as “two and a half bathrooms,” and puts the neighborhood in the headline. Highlight lines you typed are joined into one sentence. If you did not enter a wine cellar, the paragraph does not grow one.",
          "Draft copy stays off the public page until a broker approves it. That split matters when an agent fixes a typo after approval: the agent’s edit returns the wording to draft, so the live page cannot drift ahead of the person who signed off.",
          "None of this replaces a measurement or a disclosure. It only keeps the sentence you publish tied to the record you already keep.",
        ].join("\n\n"),
      },
      {
        slug: "caption-the-room-you-actually-photographed",
        title: "Caption the room you actually photographed",
        excerpt: "A photo record is a room name, a caption, and a path. Buyers should be able to tell the kitchen from the porch without guessing.",
        authorName: "Amina Rahman",
        published: true,
        publishedAt: new Date("2026-11-20T15:00:00.000Z"),
        content: [
          "The listing desk does not generate photographs. Each photo row stores a room, a caption of at least a short sentence, a sort order, and a path such as /media/maple-kitchen.svg or an https address you already host.",
          "Name the room the way a buyer would look for it: Kitchen, Primary bedroom, Yard, Porch. The caption should say what is in the frame. “South-facing kitchen with the oak island” is useful. “Beautiful space” is not, and the form asks for at least eight characters so a label that short has to try harder.",
          "Sort order is the sequence on the public page. Exterior first, then the rooms people ask about, then the yard. Open-house notes stay on a separate record so a parking instruction does not get buried in a caption.",
          "The SVG plates shipped with Cedarline are stand-ins you can point at while the real files are still on a camera roll. Swap the path when the photograph is ready. The caption can stay if it still describes the room.",
        ].join("\n\n"),
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Maya Chen",
        role: "Agent, Northbank Realty",
        quote: "I stopped rewriting the same bed-and-bath sentence. I enter the counts, queue the draft, and Marcus approves it before it goes on the public page.",
        sortOrder: 1,
        published: true,
      },
      {
        name: "Andre Wallace",
        role: "Broker, Field & Co.",
        quote: "The approval step is the part I wanted. Agents can draft all day, and the live listing does not change until I mark the copy approved.",
        sortOrder: 2,
        published: true,
      },
      {
        name: "Priya Shah",
        role: "Listing coordinator, Oak Desk",
        quote: "Photo captions with a room name saved us from a gallery where every image was called front. The path stays local, which is what our brokerage asked for.",
        sortOrder: 3,
        published: true,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Solo desk",
        price: "$29",
        period: "per month",
        description: "One agent, their own listings, and the description queue.",
        features: "Own listing records\nPhoto captions and open houses\nQueue a fact-based description\nEmail support at the desk",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Broker desk",
        price: "$79",
        period: "per month",
        description: "A broker reviews copy and keeps the register without taking on admin chores.",
        features: "Everything in Solo\nApprove or send back descriptions\nFull listing register and CSV export\nJob queue button on the desk",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Brokerage",
        price: "$199",
        period: "per month",
        description: "Admins manage roles, the copywriter switch, and the people on the desk.",
        features: "Everything in Broker\nUsers, roles, and audit log\nCopywriter feature flag\nJournal, pricing, and testimonials",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
