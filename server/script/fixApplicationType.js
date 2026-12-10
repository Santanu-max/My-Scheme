/* =========================================================
   Fix ONLINE / OFFLINE tags so they match the "How to apply" text.

   Preview only (nothing is written):   node script/fixApplicationType.js
   Apply the changes to the database:   node script/fixApplicationType.js --apply

   Restart the server afterwards (the matching index is cached).
========================================================= */

import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import Scheme from "../models/Scheme.js";
import { resolveApplicationMode } from "../utils/applicationMode.js";

dotenv.config();

const APPLY = process.argv.includes("--apply");

const run = async () => {
  await connectDB();

  const docs = await Scheme.find(
    {},
    "schemeName application applicationType applicationUrl hasOnlineApply"
  ).lean();

  const ops = [];
  const moves = {};
  const samples = [];

  for (const doc of docs) {
    const next = resolveApplicationMode(
      doc.application,
      doc.applicationType
    );

    const nextHasOnline = next === "ONLINE" && Boolean(doc.applicationUrl);

    if (next === doc.applicationType && nextHasOnline === doc.hasOnlineApply) {
      continue;
    }

    const key = `${doc.applicationType} -> ${next}`;
    moves[key] = (moves[key] || 0) + 1;

    if (samples.length < 8 && next !== doc.applicationType) {
      samples.push({
        name: String(doc.schemeName).slice(0, 70),
        change: key,
        text: String(doc.application || "").replace(/\s+/g, " ").slice(0, 140),
      });
    }

    ops.push({
      updateOne: {
        filter: { _id: doc._id },
        update: {
          $set: { applicationType: next, hasOnlineApply: nextHasOnline },
        },
      },
    });
  }

  console.log("--------------------------------------");
  console.log(`Schemes checked : ${docs.length}`);
  console.log(`Schemes to fix  : ${ops.length}`);
  Object.entries(moves).forEach(([k, v]) => console.log(`  ${k}: ${v}`));
  console.log("--------------------------------------");
  samples.forEach((s) => {
    console.log(`${s.change}  |  ${s.name}`);
    console.log(`   "${s.text}"`);
  });

  if (!APPLY) {
    console.log("\nPreview only. Run with --apply to save these changes.");
  } else if (ops.length) {
    const result = await Scheme.bulkWrite(ops, { ordered: false });
    console.log(`\nUpdated ${result.modifiedCount} schemes. Restart the server.`);
  } else {
    console.log("\nNothing to update.");
  }

  await mongoose.disconnect();
};

run().catch((error) => {
  console.error("Failed:", error.message);
  process.exit(1);
});