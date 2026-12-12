import "dotenv/config";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { fileURLToPath } from "url";
import connectDb from "../config/DB.js";
import UserModel from "../models/User.Models.js";
import Item from "../models/Item.js";
import ClaimedModel from "../models/claimed.models.js";
import MarketplaceItem from "../models/MarketplaceItem.js";
import Conversation from "../models/Conversation.model.js";
import Message from "../models/message.model.js";
import Note from "../models/Notes.Models.js";
import Interview from "../models/interview.models.js";

const svgDataUrl = (svg) =>
  `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.trim())}`;

const makeAvatar = (initials, bg1, bg2) =>
  svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
  </defs>
  <rect width="240" height="240" rx="120" fill="url(#g)"/>
  <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="84" font-weight="700">${initials}</text>
</svg>`);

const makeCover = () =>
  svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400" viewBox="0 0 1200 400">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="50%" stop-color="#1e3a8a"/>
      <stop offset="100%" stop-color="#312e81"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="400" fill="url(#bg)"/>
  <circle cx="200" cy="80" r="180" fill="#3b82f6" fill-opacity="0.18"/>
  <circle cx="980" cy="320" r="220" fill="#6366f1" fill-opacity="0.2"/>
  <text x="72" y="210" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="46" font-weight="700">CampusLoop</text>
  <text x="72" y="258" fill="#bfdbfe" font-family="system-ui, -apple-system, sans-serif" font-size="22">AI-Powered Campus Platform for Students</text>
</svg>`);

const makeCardImage = (title, subtitle, badge, c1, c2) =>
  svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
  <defs>
    <linearGradient id="card" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c2}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="520" fill="url(#card)"/>
  <circle cx="680" cy="90" r="160" fill="#ffffff" fill-opacity="0.08"/>
  <circle cx="110" cy="440" r="140" fill="#ffffff" fill-opacity="0.06"/>
  <rect x="52" y="54" width="180" height="40" rx="20" fill="#ffffff" fill-opacity="0.18"/>
  <text x="142" y="80" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="700">${badge}</text>
  <text x="52" y="265" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="40" font-weight="700">${title}</text>
  <text x="52" y="315" fill="#e2e8f0" font-family="system-ui, -apple-system, sans-serif" font-size="22">${subtitle}</text>
  <text x="52" y="465" fill="#cbd5e1" font-family="system-ui, -apple-system, sans-serif" font-size="17">CampusLoop Verified Listing</text>
</svg>`);

let seedingPromise = null;

export const DEMO_EMAIL = "admin@gmail.com";
export const DEMO_PASSWORD = "1234";

export const ensureDemoData = async () => {
  if (mongoose.connection.readyState !== 1) return null;

  if (!seedingPromise) {
    seedingPromise = runSeed().finally(() => {
      seedingPromise = null;
    });
  }
  return seedingPromise;
};

async function runSeed() {
  const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 10);

  // 1. Ensure Demo Admin User (admin@gmail.com / 1234)
  let adminUser = await UserModel.findOne({ email: DEMO_EMAIL });
  if (!adminUser) {
    adminUser = await UserModel.create({
      name: "Utkarsh Srivastav",
      email: DEMO_EMAIL,
      password: hashedPassword,
      phone: "+91 98765 43210",
      credits: 500,
      isCreditAvailable: true,
      theme: "dark",
      ProfileImage: makeAvatar("US", "#2563eb", "#4f46e5"),
      CoverImage: makeCover(),
    });
  } else {
    let changed = false;
    const passwordMatches =
      adminUser.password && (await bcrypt.compare(DEMO_PASSWORD, adminUser.password));
    if (!passwordMatches) {
      adminUser.password = hashedPassword;
      changed = true;
    }
    if (!adminUser.ProfileImage) {
      adminUser.ProfileImage = makeAvatar("US", "#2563eb", "#4f46e5");
      changed = true;
    }
    if (!adminUser.CoverImage) {
      adminUser.CoverImage = makeCover();
      changed = true;
    }
    if ((adminUser.credits ?? 0) < 100) {
      adminUser.credits = 500;
      adminUser.isCreditAvailable = true;
      changed = true;
    }
    if (changed) await adminUser.save();
  }

  // 2. Ensure Peer Campus Students
  const peerConfigs = [
    {
      name: "Priya Verma",
      email: "priya.verma@campus.edu",
      phone: "+91 98111 22334",
      ProfileImage: makeAvatar("PV", "#db2777", "#7c3aed"),
    },
    {
      name: "Aarav Sharma",
      email: "aarav.sharma@campus.edu",
      phone: "+91 98222 33445",
      ProfileImage: makeAvatar("AS", "#059669", "#0d9488"),
    },
    {
      name: "Rohan Mehta",
      email: "rohan.mehta@campus.edu",
      phone: "+91 98333 44556",
      ProfileImage: makeAvatar("RM", "#d97706", "#dc2626"),
    },
    {
      name: "Ananya Iyer",
      email: "ananya.iyer@campus.edu",
      phone: "+91 98444 55667",
      ProfileImage: makeAvatar("AI", "#0284c7", "#4338ca"),
    },
  ];

  const peers = [];
  for (const cfg of peerConfigs) {
    let peer = await UserModel.findOne({ email: cfg.email });
    if (!peer) {
      peer = await UserModel.create({
        ...cfg,
        password: hashedPassword,
        credits: 200,
      });
    }
    peers.push(peer);
  }
  const [priya, aarav, rohan, ananya] = peers;

  // 3. Lost & Found Items
  const existingItemCount = await Item.countDocuments({ postedBy: adminUser._id });
  let createdItems = [];
  if (existingItemCount === 0) {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;

    createdItems = await Item.insertMany([
      {
        title: "Found Apple AirPods Pro (2nd Gen)",
        description:
          "Found a white MagSafe charging case with AirPods Pro near the 2nd floor silent study cubicles in Central Library. Mention the sticker inside the lid to claim.",
        category: "electronics",
        type: "found",
        location: "Central Library - 2nd Floor",
        date: new Date(now - 1 * day),
        images: [makeCardImage("AirPods Pro (2nd Gen)", "Central Library - 2nd Floor", "FOUND ITEM", "#1d4ed8", "#0f172a")],
        status: "active",
        postedBy: adminUser._id,
      },
      {
        title: "Lost Black Leather Wallet & Metro Card",
        description:
          "Lost my slim black leather wallet near Counter 2 in the Main Cafeteria around 1:30 PM. Contains a Delhi Metro card and library pass.",
        category: "wallet",
        type: "lost",
        location: "Main Cafeteria - Counter 2",
        date: new Date(now - 2 * day),
        images: [makeCardImage("Black Leather Wallet", "Main Cafeteria - Counter 2", "LOST ITEM", "#b91c1c", "#1e293b")],
        status: "active",
        postedBy: adminUser._id,
      },
      {
        title: "Found Steel Blue Hydro Flask Bottle",
        description:
          "Left behind after the morning tech seminar in Auditorium Hall B. 32oz matte steel blue bottle with a developer sticker.",
        category: "accessories",
        type: "found",
        location: "Auditorium Hall B",
        date: new Date(now - 3 * day),
        images: [makeCardImage("Hydro Flask 32oz", "Auditorium Hall B", "CLAIMED", "#0f766e", "#1e293b")],
        status: "claimed",
        postedBy: adminUser._id,
        claimedBy: rohan._id,
      },
      {
        title: "Lost MacBook Pro 67W USB-C Charger",
        description:
          "Left my Apple 67W USB-C power adapter plugged in under Desk 14 in CSE Block Lab 304 after the DBMS practical.",
        category: "electronics",
        type: "lost",
        location: "CSE Block - Lab 304",
        date: new Date(now - 1 * day),
        images: [makeCardImage("MacBook 67W Charger", "CSE Block - Lab 304", "LOST ITEM", "#7c2d12", "#1e293b")],
        status: "active",
        postedBy: aarav._id,
      },
      {
        title: "Found Casio fx-991EX Scientific Calculator",
        description:
          "Found on Seat B-12 in Exam Hall C right after the Engineering Mathematics exam. Protective slide cover has a small scratch.",
        category: "electronics",
        type: "found",
        location: "Exam Hall C",
        date: new Date(now - 4 * day),
        images: [makeCardImage("Casio fx-991EX", "Exam Hall C", "FOUND ITEM", "#047857", "#0f172a")],
        status: "claimed",
        postedBy: priya._id,
        claimedBy: adminUser._id,
      },
      {
        title: "Found Campus Student ID Card (B.Tech CSE)",
        description:
          "Found a B.Tech CSE 3rd year student ID card on the walkway outside Admin Block Reception. Contact to verify roll number.",
        category: "id_cards",
        type: "found",
        location: "Admin Block Reception",
        date: new Date(now - 2 * day),
        images: [makeCardImage("Campus Student ID", "Admin Block Reception", "FOUND ITEM", "#4338ca", "#0f172a")],
        status: "active",
        postedBy: rohan._id,
      },
      {
        title: "Lost Navy Wildcraft Backpack with Lab Manual",
        description:
          "Misplaced a navy blue Wildcraft backpack near the Basketball Court bleachers during evening practice. Contains a spiral OS lab manual.",
        category: "bag",
        type: "lost",
        location: "Basketball Court",
        date: new Date(now - 5 * day),
        images: [makeCardImage("Wildcraft Backpack", "Basketball Court", "LOST ITEM", "#be123c", "#1e293b")],
        status: "active",
        postedBy: ananya._id,
      },
      {
        title: "Found Silver Hostel Room Keychain",
        description:
          "Two silver keys on a blue CampusFest lanyard found near the Hostel Block B bicycle stand.",
        category: "keys",
        type: "found",
        location: "Hostel Block B Entrance",
        date: new Date(now - 6 * day),
        images: [makeCardImage("Hostel Keys & Lanyard", "Hostel Block B", "FOUND ITEM", "#0369a1", "#0f172a")],
        status: "active",
        postedBy: aarav._id,
      },
    ]);
  } else {
    createdItems = await Item.find().sort({ createdAt: -1 });
  }

  // 4. Claim Requests (Incoming on admin's items & Outgoing by admin)
  const existingClaimsCount = await ClaimedModel.countDocuments({
    $or: [{ postedBy: adminUser._id }, { claimant: adminUser._id }],
  });
  if (existingClaimsCount === 0 && createdItems.length >= 6) {
    const airpods = createdItems.find((i) => i.title.includes("AirPods")) || createdItems[0];
    const hydroFlask = createdItems.find((i) => i.title.includes("Hydro Flask")) || createdItems[2];
    const macCharger = createdItems.find((i) => i.title.includes("MacBook")) || createdItems[3];
    const calculator = createdItems.find((i) => i.title.includes("Casio")) || createdItems[4];
    const studentId = createdItems.find((i) => i.title.includes("Student ID")) || createdItems[5];

    await ClaimedModel.insertMany([
      {
        item: airpods._id,
        postedBy: adminUser._id,
        claimant: priya._id,
        identifyingDetails:
          "White MagSafe charging case with a small blue lightning sticker inside the top lid and engraved initials P.V. on the back.",
        lostLocation: "Central Library - 2nd Floor",
        lostDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        status: "pending",
        score: null,
      },
      {
        item: hydroFlask._id,
        postedBy: adminUser._id,
        claimant: rohan._id,
        identifyingDetails:
          "32oz matte steel blue Hydro Flask with a GitHub Octocat sticker near the bottom rim and a slight dent on the cap.",
        lostLocation: "Auditorium Hall B",
        lostDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        status: "approved",
        score: 92,
      },
      {
        item: calculator._id,
        postedBy: priya._id,
        claimant: adminUser._id,
        identifyingDetails:
          "Casio fx-991EX ClassWiz with a diagonal scratch on the slide cover and my initials written inside the battery flap.",
        lostLocation: "Exam Hall C - Seat B-12",
        lostDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        status: "approved",
        score: 95,
      },
      {
        item: studentId._id,
        postedBy: rohan._id,
        claimant: adminUser._id,
        identifyingDetails:
          "B.Tech CSE 3rd Year ID card in a transparent sleeve with blue campus ribbon.",
        lostLocation: "Admin Block Reception",
        lostDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        status: "pending",
        score: null,
      },
      {
        item: macCharger._id,
        postedBy: aarav._id,
        claimant: adminUser._id,
        identifyingDetails:
          "Apple 67W USB-C charger with a braided 2m cable.",
        lostLocation: "CSE Block - Lab 304",
        lostDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        status: "rejected",
        score: 40,
        rejectReason: "Serial number suffix did not match the adapter found at Lab 304.",
      },
    ]);
  }

  // 5. Campus Marketplace Items
  const existingMarketCount = await MarketplaceItem.countDocuments({ seller: adminUser._id });
  if (existingMarketCount === 0) {
    await MarketplaceItem.insertMany([
      {
        title: "Cracking the Coding Interview (6th Edition)",
        description:
          "Clean copy with zero torn pages and minimal pencil notes. Essential for FAANG and product-based campus placements.",
        price: 450,
        category: "books",
        condition: "like_new",
        images: [makeCardImage("Cracking the Coding Interview", "6th Edition - Placement Prep", "Rs. 450", "#1e40af", "#0f172a")],
        status: "available",
        seller: adminUser._id,
        location: "Hostel Block A",
      },
      {
        title: "Logitech MX Master 3S Wireless Mouse",
        description:
          "Quiet-click ergonomic productivity mouse in graphite. Used for 4 months, includes USB-C cable and Logi Bolt receiver.",
        price: 4200,
        category: "electronics",
        condition: "like_new",
        images: [makeCardImage("Logitech MX Master 3S", "Graphite - Box & Receiver", "Rs. 4,200", "#0f766e", "#0f172a")],
        status: "available",
        seller: adminUser._id,
        location: "CSE Department",
      },
      {
        title: "Adjustable Aluminium Laptop Stand",
        description:
          "Foldable ventilated aluminium stand suitable for 13 to 16 inch laptops. Great posture support for long coding sessions.",
        price: 650,
        category: "accessories",
        condition: "good",
        images: [makeCardImage("Aluminium Laptop Stand", "Foldable & Ergonomic", "SOLD", "#475569", "#0f172a")],
        status: "sold",
        seller: adminUser._id,
        location: "Central Library Gate",
      },
      {
        title: "CLRS Introduction to Algorithms (4th Ed)",
        description:
          "Hardcover edition in excellent condition. Ideal for DSA, Design & Analysis of Algorithms, and GATE preparation.",
        price: 600,
        category: "books",
        condition: "good",
        images: [makeCardImage("CLRS Algorithms (4th Ed)", "Hardcover - Excellent Condition", "Rs. 600", "#3730a3", "#0f172a")],
        status: "available",
        seller: aarav._id,
        location: "Academic Block 2",
      },
      {
        title: "Casio fx-991CW Scientific Calculator",
        description:
          "Brand new high-resolution scientific calculator allowed in university exams. Barely used for one semester.",
        price: 850,
        category: "electronics",
        condition: "new",
        images: [makeCardImage("Casio fx-991CW", "Exam Approved - Like New", "Rs. 850", "#0369a1", "#0f172a")],
        status: "available",
        seller: priya._id,
        location: "Girls Hostel Gate",
      },
      {
        title: "Ergonomic Mesh Study Chair",
        description:
          "Comfortable lumbar-support revolving desk chair with adjustable height. Graduating senior moving out.",
        price: 2400,
        category: "furniture",
        condition: "good",
        images: [makeCardImage("Ergonomic Study Chair", "Lumbar Support - Hostel Pickup", "Rs. 2,400", "#7e22ce", "#0f172a")],
        status: "available",
        seller: rohan._id,
        location: "Hostel Block C - Room 214",
      },
      {
        title: "Arduino Uno R3 + 37-in-1 Sensor Kit",
        description:
          "Complete IoT & Embedded Systems starter kit with breadboard, jumper wires, ultrasonic sensor, and servo motor.",
        price: 1100,
        category: "electronics",
        condition: "like_new",
        images: [makeCardImage("Arduino Uno + Sensor Kit", "IoT & Robotics Starter Pack", "Rs. 1,100", "#047857", "#0f172a")],
        status: "available",
        seller: ananya._id,
        location: "ECE Innovation Lab",
      },
      {
        title: "Engineering Drawing Kit & Mini Drafter",
        description:
          "Includes Omega mini drafter, compass set, French curves, and sheet container tube in neat condition.",
        price: 350,
        category: "stationery",
        condition: "fair",
        images: [makeCardImage("Engineering Drafter Kit", "Mini Drafter + Sheet Tube", "Rs. 350", "#b45309", "#0f172a")],
        status: "available",
        seller: aarav._id,
        location: "Mechanical Workshop",
      },
    ]);
  }

  // 6. Real-time Chat Conversations & Messages
  const existingConvCount = await Conversation.countDocuments({
    participants: adminUser._id,
  });
  if (existingConvCount === 0) {
    const convSeeds = [
      {
        peer: priya,
        messages: [
          {
            sender: priya._id,
            receiver: adminUser._id,
            message: "Hi Utkarsh! I saw your Lost & Found post about the AirPods Pro found in the Central Library.",
          },
          {
            sender: adminUser._id,
            receiver: priya._id,
            message: "Hey Priya! Yes, I submitted a quick verification check. Are those the ones with the blue lightning sticker inside the lid?",
          },
          {
            sender: priya._id,
            receiver: adminUser._id,
            message: "Yes! That's mine — engraved with P.V. on the back. Can I collect them near the library reception at 4 PM?",
          },
          {
            sender: adminUser._id,
            receiver: priya._id,
            message: "Sure, 4 PM at Central Library ground floor works great!",
          },
        ],
      },
      {
        peer: aarav,
        messages: [
          {
            sender: adminUser._id,
            receiver: aarav._id,
            message: "Hey Aarav, is the CLRS 4th Edition Algorithms book still available on Campus Marketplace?",
          },
          {
            sender: aarav._id,
            receiver: adminUser._id,
            message: "Yes it is! Hardcover copy in great shape. I can bring it to Academic Block 2 tomorrow morning.",
          },
          {
            sender: adminUser._id,
            receiver: aarav._id,
            message: "Awesome, let's meet right after the 10 AM OS lecture.",
          },
        ],
      },
      {
        peer: rohan,
        messages: [
          {
            sender: rohan._id,
            receiver: adminUser._id,
            message: "Thanks for approving my Hydro Flask claim! Really appreciate it.",
          },
          {
            sender: adminUser._id,
            receiver: rohan._id,
            message: "No problem at all! Glad you got it back.",
          },
        ],
      },
    ];

    for (const seed of convSeeds) {
      const createdMessages = await Message.insertMany(seed.messages);
      await Conversation.create({
        participants: [adminUser._id, seed.peer._id],
        messages: createdMessages.map((m) => m._id),
      });
    }
  }

  // 7. AI Exam Notes History (with valid Mermaid + Recharts payloads)
  const existingNotesCount = await Note.countDocuments({ user: adminUser._id });
  if (existingNotesCount === 0) {
    const demoNotes = await Note.insertMany([
      {
        user: adminUser._id,
        topic: "System Design & Microservices Architecture",
        revisionMode: false,
        includeDiagram: true,
        includeChart: true,
        content: {
          subTopics: {
            "⭐": [
              "Load Balancing (L4 vs L7)",
              "Consistent Hashing",
              "CAP Theorem & PACELC",
            ],
            "⭐⭐": [
              "API Gateway Pattern",
              "Redis Caching Strategies",
              "Database Sharding & Replication",
            ],
            "⭐⭐⭐": [
              "Circuit Breaker & Fault Tolerance",
              "Event-Driven Messaging with Kafka",
              "Rate Limiting (Token Bucket)",
            ],
          },
          importance: "⭐⭐⭐",
          notes:
            "# System Design & Microservices Architecture\n\n## Core Scalability Principles\n- **Horizontal Scaling**: Adding more commodity nodes behind a load balancer rather than upgrading a single machine.\n- **Caching Layers**: Use **Redis** with Cache-Aside or Write-Through patterns to reduce database read latency.\n\n## Microservices Communication\n- **Synchronous**: REST/HTTP or gRPC via an API Gateway for low-latency request-response flows.\n- **Asynchronous**: Message brokers like **Apache Kafka** or RabbitMQ decouple producers and consumers for high throughput.\n\n## Reliability Patterns\n- **Circuit Breaker**: Prevents cascading failures when a downstream service becomes unresponsive.\n- **Idempotency Keys**: Ensures retries for payments or mutations do not duplicate side effects.",
          revisionPoints: [
            "CAP Theorem: Consistency, Availability, Partition Tolerance (pick 2 during a partition).",
            "Consistent Hashing minimizes key remapping when cache nodes scale up or down.",
            "Token Bucket & Sliding Window algorithms protect APIs from traffic spikes.",
            "Database Read Replicas scale reads; Sharding scales writes and storage.",
            "Saga Pattern manages distributed transactions across independent microservices.",
          ],
          questions: {
            short: [
              "Differentiate between horizontal scaling and vertical scaling with one example.",
              "What is Cache-Aside strategy and when can stale data occur?",
              "Why do microservices prefer database-per-service over a shared monolithic DB?",
            ],
            long: [
              "Design a URL Shortener (like bit.ly) handling 100M daily active users. Discuss hashing, DB schema, caching, and analytics.",
              "Explain the CAP Theorem and compare CP vs AP systems using MongoDB, Cassandra, and ZooKeeper.",
            ],
            diagram:
              "Draw a scalable request pipeline showing Client, CDN, Load Balancer, API Gateway, Microservices, Redis Cache, and Database.",
          },
          diagram: {
            type: "flowchart",
            data: "graph TD\n[Client App] --> [API Gateway]\n[API Gateway] --> [Auth Service]\n[API Gateway] --> [Core Microservice]\n[Core Microservice] --> [Redis Cache]\n[Core Microservice] --> [Primary Database]",
          },
          charts: [
            {
              type: "bar",
              title: "Interview Topic Weightage (%)",
              data: [
                { name: "Caching", value: 25 },
                { name: "DB Scaling", value: 30 },
                { name: "Messaging", value: 20 },
                { name: "Rate Limit", value: 15 },
                { name: "Security", value: 10 },
              ],
            },
          ],
        },
      },
      {
        user: adminUser._id,
        topic: "Database Management Systems (DBMS) & Indexing",
        revisionMode: false,
        includeDiagram: true,
        includeChart: true,
        content: {
          subTopics: {
            "⭐": ["ACID Properties", "Primary vs Foreign Keys", "1NF, 2NF, 3NF, BCNF"],
            "⭐⭐": ["B+ Tree Indexing", "Query Execution Plans", "Joins & Aggregations"],
            "⭐⭐⭐": ["Concurrency Control & MVCC", "Deadlock Prevention", "Compound Indexes in MongoDB"],
          },
          importance: "⭐⭐⭐",
          notes:
            "# Database Management Systems (DBMS)\n\n## ACID Transactions\n- **Atomicity**: All operations in a transaction succeed together or roll back completely.\n- **Consistency**: Transactions transition the database from one valid state to another.\n- **Isolation**: Concurrent transactions execute without interfering with intermediate states.\n- **Durability**: Committed data persists even across power loss or crashes.\n\n## Indexing Internals\n- **B+ Trees** keep all data pointers at leaf nodes linked sequentially, making range queries (`BETWEEN`, `>`, `<`) extremely fast.\n- **Compound Indexes** follow the leftmost prefix rule for optimal lookup performance.",
          revisionPoints: [
            "BCNF eliminates transitive and partial dependencies for every determinant.",
            "Clustered index dictates physical row order; non-clustered stores pointers.",
            "MVCC avoids read-write locks by maintaining snapshot versions.",
            "Avoid over-indexing write-heavy tables because every INSERT/UPDATE updates indexes.",
          ],
          questions: {
            short: [
              "Why are B+ Trees preferred over Binary Search Trees for disk-based databases?",
              "Define Phantom Read and which SQL isolation level prevents it.",
            ],
            long: [
              "Explain database normalization from 1NF up to BCNF with an anomaly-driven student course table example.",
            ],
            diagram: "Illustrate the lifecycle of a SQL/NoSQL query from parser to storage engine.",
          },
          diagram: {
            type: "process",
            data: "graph TD\n[SQL Query] --> [Parser and Validator]\n[Parser and Validator] --> [Query Optimizer]\n[Query Optimizer] --> [Index Scan Engine]\n[Index Scan Engine] --> [Storage Disk Pages]",
          },
          charts: [
            {
              type: "pie",
              title: "DBMS Exam Marks Distribution",
              data: [
                { name: "Normalization", value: 25 },
                { name: "Indexing", value: 25 },
                { name: "Transactions", value: 30 },
                { name: "SQL Queries", value: 20 },
              ],
            },
          ],
        },
      },
      {
        user: adminUser._id,
        topic: "React 19 State Management & Performance",
        revisionMode: true,
        includeDiagram: true,
        includeChart: true,
        content: {
          subTopics: {
            "⭐": ["Virtual DOM & Reconciliation", "useEffect Cleanup", "Redux Toolkit Slices"],
            "⭐⭐": ["React.lazy & Code Splitting", "Memoization (useMemo, useCallback)"],
            "⭐⭐⭐": ["Concurrent Rendering", "Custom Hooks Architecture"],
          },
          importance: "⭐⭐",
          notes:
            "# React 19 Performance Cheat Sheet\n\n- **Lazy Loading**: Split heavy bundles (charts, diagrams, video players) with `React.lazy` and `Suspense`.\n- **Redux Toolkit**: Centralize shared client state with predictable slices and normalized payloads.\n- **Keys in Lists**: Always pass stable unique `_id` keys instead of array indices.",
          revisionPoints: [
            "React.lazy reduces initial bundle JS parse time.",
            "Always return cleanup functions in useEffect for Socket.IO listeners and timers.",
            "Use Redux Toolkit for cross-page state; keep local form state inside components.",
          ],
          questions: {
            short: [
              "Why should array indices be avoided as React list keys when items reorder?",
              "How does React.lazy improve Time to Interactive (TTI)?",
            ],
            long: [
              "Explain React's reconciliation algorithm and practical strategies to eliminate unnecessary re-renders.",
            ],
            diagram: "Trace state update flow from UI event through Redux Toolkit to component re-render.",
          },
          diagram: {
            type: "flowchart",
            data: "graph TD\n[User Interaction] --> [Dispatch Action]\n[Dispatch Action] --> [Redux Reducer]\n[Redux Reducer] --> [Store Update]\n[Store Update] --> [Component Re-render]",
          },
          charts: [
            {
              type: "line",
              title: "Bundle Load Time After Code Splitting (ms)",
              data: [
                { name: "Initial", value: 920 },
                { name: "Lazy Pages", value: 540 },
                { name: "Tree Shaken", value: 380 },
                { name: "Cached", value: 140 },
              ],
            },
          ],
        },
      },
    ]);

    adminUser.notes = demoNotes.map((n) => n._id);
    await adminUser.save();
  }

  // 8. AI Interview History & Detailed Reports
  const existingInterviewsCount = await Interview.countDocuments({ userId: adminUser._id });
  if (existingInterviewsCount === 0) {
    await Interview.insertMany([
      {
        userId: adminUser._id,
        role: "Full Stack MERN Developer",
        experience: "1-2 Years",
        mode: "technical",
        resumeText:
          "Utkarsh Srivastav — Full Stack MERN Developer skilled in React, Node.js, Express, MongoDB, Socket.IO, Redux Toolkit, Tailwind CSS, and AI integrations.",
        finalScore: 8.4,
        status: "completed",
        questions: [
          {
            question: "How do you secure JWT authentication in a MERN application across local and production environments?",
            difficulty: "medium",
            timeLimit: 120,
            answer:
              "I store JWTs in HTTP-only cookies rather than localStorage to prevent XSS token theft, and dynamically toggle secure and sameSite=none attributes for HTTPS production vs lax on localhost.",
            feedback:
              "Strong security awareness! Mentioning XSS protection and cross-origin cookie flags shows real production experience.",
            score: 8.8,
            confidence: 9,
            communication: 8.5,
            correctness: 9,
          },
          {
            question: "Why must a Stripe webhook route be registered before express.json() middleware in Express?",
            difficulty: "medium",
            timeLimit: 120,
            answer:
              "Stripe verifies webhook signatures against the exact raw request body bytes. If express.json() parses it first, the signature verification fails, so we mount express.raw({ type: 'application/json' }) before express.json().",
            feedback:
              "Spot on. Clear, concise, and technically accurate explanation.",
            score: 9.0,
            confidence: 9,
            communication: 9,
            correctness: 9,
          },
          {
            question: "How does Socket.IO handle real-time messaging and online presence in your chat module?",
            difficulty: "medium",
            timeLimit: 120,
            answer:
              "When a user logs in, the client connects with their userId query param, the server maps userId to socketId, broadcasts getOnlineUsers, and emits newMessage directly to the receiver's socket.",
            feedback:
              "Great practical walkthrough. You could also mention scaling across multiple server instances using a Redis adapter.",
            score: 8.0,
            confidence: 8,
            communication: 8,
            correctness: 8,
          },
          {
            question: "How did you optimize frontend bundle size for heavy libraries like Mermaid and Recharts?",
            difficulty: "hard",
            timeLimit: 150,
            answer:
              "We lazy-loaded heavy route components like Notes, Chat, and AI Interview pages using React.lazy and Suspense so the landing page loads fast without downloading diagramming libraries upfront.",
            feedback:
              "Excellent performance mindset backed by concrete implementation.",
            score: 7.8,
            confidence: 8,
            communication: 8,
            correctness: 7.5,
          },
        ],
      },
      {
        userId: adminUser._id,
        role: "Backend Node.js Engineer",
        experience: "Fresher",
        mode: "technical",
        resumeText:
          "Built REST APIs with Express 5, MongoDB Atlas, Mongoose indexing, Cloudinary file uploads via Multer, and Gemini/OpenRouter AI orchestration.",
        finalScore: 7.8,
        status: "completed",
        questions: [
          {
            question: "How do MongoDB text indexes and compound indexes improve marketplace search performance?",
            difficulty: "medium",
            timeLimit: 120,
            answer:
              "Text indexes tokenize title and description fields for fast full-text queries, while compound indexes on category, status, and createdAt avoid full collection scans during filtered sorting.",
            feedback:
              "Well structured answer. Mentioning index cardinality and write trade-offs would make it a 9+.",
            score: 8.0,
            confidence: 8,
            communication: 8,
            correctness: 8,
          },
          {
            question: "What happens in Multer + Cloudinary uploads if temporary files are not cleaned up?",
            difficulty: "easy",
            timeLimit: 90,
            answer:
              "Disk storage accumulates stale files and wastes server storage, so we unlink temporary files inside both try and catch blocks after uploading to Cloudinary or parsing PDFs.",
            feedback:
              "Good defensive coding practice! Clean error-path cleanup is essential.",
            score: 8.2,
            confidence: 8.5,
            communication: 8,
            correctness: 8,
          },
          {
            question: "How do you validate and sanitize unreliable JSON outputs returned by LLMs?",
            difficulty: "hard",
            timeLimit: 150,
            answer:
              "We enforce strict JSON schema prompts, strip markdown code fences, extract the outermost JSON braces safely, and wrap JSON.parse in try-catch with graceful error handling.",
            feedback:
              "Very practical production pattern for LLM reliability.",
            score: 7.2,
            confidence: 7.5,
            communication: 7,
            correctness: 7.5,
          },
        ],
      },
      {
        userId: adminUser._id,
        role: "Software Engineer — Behavioral",
        experience: "Fresher",
        mode: "hr",
        resumeText: "Full stack student developer passionate about building AI-enabled campus products.",
        finalScore: 9.0,
        status: "completed",
        questions: [
          {
            question: "Tell me about a challenging bug you debugged recently and how you resolved it.",
            difficulty: "easy",
            timeLimit: 120,
            answer:
              "Authentication cookies worked in production HTTPS but failed on localhost due to secure and sameSite=none flags. I inspected network headers, made cookie options environment-aware, and verified both dev and prod flows.",
            feedback:
              "Clear STAR-method storytelling with measurable root-cause diagnosis.",
            score: 9.2,
            confidence: 9.5,
            communication: 9,
            correctness: 9,
          },
          {
            question: "Why did you build CampusLoop and what impact does it aim to have?",
            difficulty: "easy",
            timeLimit: 120,
            answer:
              "Students constantly juggle separate WhatsApp groups for lost items, secondhand books, and interview prep. CampusLoop unifies Lost & Found verification, peer marketplace, real-time chat, and AI study/interview tools in one platform.",
            feedback:
              "Compelling product vision and clear articulation of user pain points.",
            score: 8.8,
            confidence: 9,
            communication: 9,
            correctness: 8.5,
          },
        ],
      },
    ]);
  }

  return {
    adminEmail: DEMO_EMAIL,
    adminId: adminUser._id,
  };
}

// Allow standalone CLI execution: `npm run seed`
const isDirectRun =
  process.argv[1] &&
  fileURLToPath(import.meta.url).toLowerCase() === process.argv[1].toLowerCase();

if (isDirectRun) {
  connectDb()
    .then(() => ensureDemoData())
    .then((res) => {
      console.log("✅ Demo data seeded successfully:", res);
      process.exit(0);
    })
    .catch((err) => {
      console.error("❌ Demo seed failed:", err);
      process.exit(1);
    });
}
