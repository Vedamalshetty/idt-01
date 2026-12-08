import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import fs from "node:fs";
import path from "node:path";

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || "development-only-change-this";
const dataFile = path.resolve("server/data.json");

app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : true, credentials: true }));
app.use(express.json({ limit: "2mb" }));

function readData() {
  if (!fs.existsSync(dataFile)) {
    fs.mkdirSync(path.dirname(dataFile), { recursive: true });
    fs.writeFileSync(dataFile, JSON.stringify({
      users: [],
      listings: [
        { id: "seed-redgram", crop: "Red Gram", variety: "BRG-2", quantity: "12 tonnes", district: "Kalaburagi", expectedPrice: 7200, grade: "Grade A", availability: "15 Dec 2026", status: "Active" },
        { id: "seed-maize", crop: "Maize", variety: "Hybrid", quantity: "8 tonnes", district: "Belagavi", expectedPrice: 2380, grade: "Grade A", availability: "20 Dec 2026", status: "Active" },
      ],
      loanEnquiries: [],
      offers: [],
      notifications: [],
    }, null, 2));
  }
  return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

function writeData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

function auth(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ message: "Authentication required" });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired session" });
  }
}

app.get("/api/health", (_, res) => res.json({ status: "ok" }));

app.post("/api/predict", (req, res) => {
  const { crop = "Crop", district = "District", period = "7 days" } = req.body;
  if (!String(crop).trim()) return res.status(400).json({ message: "Crop is required" });
  const basePrices = { "Red Gram": 7120, Maize: 2380, Cotton: 7650, Paddy: 2180, Soybean: 4650, Onion: 3200 };
  const base = basePrices[crop] || 2500;
  const periodFactor = period === "30 days" ? 1.028 : period === "15 days" ? 1.018 : 1.024;
  const predicted = Math.round(base * periodFactor);
  res.json({
    crop,
    district,
    period,
    currentPrice: base,
    predictedPrice: predicted,
    changePercent: ((predicted - base) / base * 100).toFixed(1),
    range: [Math.round(predicted * 0.98), Math.round(predicted * 1.025)],
    source: "Demonstration estimate",
    timestamp: new Date().toISOString(),
  });
});

app.post("/api/auth/register", async (req, res) => {
  const { name, email, password, role = "farmer", phone = "" } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required" });
  const data = readData();
  if (data.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ message: "An account with this email already exists" });
  }
  const user = { id: cryptoId(), name, email: email.toLowerCase(), phone, role, passwordHash: await bcrypt.hash(password, 10), createdAt: new Date().toISOString() };
  data.users.push(user);
  writeData(data);
  res.status(201).json({ token: sign(user), user: publicUser(user) });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const data = readData();
  const user = data.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
  if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  res.json({ token: sign(user), user: publicUser(user) });
});

app.get("/api/listings", (req, res) => {
  const data = readData();
  const { crop = "", district = "", maxPrice = "" } = req.query;
  let listings = data.listings;
  if (crop) listings = listings.filter((x) => x.crop.toLowerCase().includes(String(crop).toLowerCase()));
  if (district) listings = listings.filter((x) => x.district.toLowerCase().includes(String(district).toLowerCase()));
  if (maxPrice) listings = listings.filter((x) => Number(x.expectedPrice) <= Number(maxPrice));
  res.json(listings);
});

app.post("/api/listings", auth, (req, res) => {
  if (req.user.role !== "farmer") return res.status(403).json({ message: "Only farmers can publish listings" });
  const data = readData();
  const listing = { id: cryptoId(), farmerId: req.user.id, ...req.body, status: "Active", createdAt: new Date().toISOString() };
  data.listings.unshift(listing);
  writeData(data);
  res.status(201).json(listing);
});

app.post("/api/loan-enquiries", auth, (req, res) => {
  const data = readData();
  const enquiry = { id: cryptoId(), farmerId: req.user.id, ...req.body, status: "Submitted", createdAt: new Date().toISOString() };
  data.loanEnquiries.unshift(enquiry);
  writeData(data);
  res.status(201).json(enquiry);
});

app.post("/api/offers", auth, (req, res) => {
  if (req.user.role !== "company") return res.status(403).json({ message: "Only companies can submit offers" });
  const data = readData();
  const offer = { id: cryptoId(), companyId: req.user.id, ...req.body, status: "Pending", createdAt: new Date().toISOString() };
  data.offers.unshift(offer);
  writeData(data);
  res.status(201).json(offer);
});

app.listen(PORT, () => console.log(`AgriConnect API listening on http://127.0.0.1:${PORT}`));

function cryptoId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function sign(user) {
  return jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role };
}
