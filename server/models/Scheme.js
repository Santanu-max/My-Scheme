import mongoose from "mongoose";

const schemeSchema = new mongoose.Schema(
  {
    schemeName: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    shortDescription: { type: String, default: "", trim: true },
    details: { type: String, default: "" },
    benefits: { type: String, default: "" },
    eligibility: { type: String, default: "" },
    application: { type: String, default: "" },
    documents: { type: String, default: "" },

    ministry: { type: String, default: null, trim: true },
    department: { type: String, default: null, trim: true },
    level: { type: String, default: null, trim: true },
    state: { type: String, default: null, index: true, trim: true },
    schemeCategory: { type: String, default: null, index: true, trim: true },
    categoryTags: { type: [String], default: [] },
    beneficiaryType: { type: String, default: null, trim: true },
    beneficiaryTags: { type: [String], default: [] },
    tags: { type: String, default: "", trim: true },

    // These fields are retained for compatibility with richer datasets.
    eligibilityAgeMin: { type: Number, default: null },
    eligibilityAgeMax: { type: Number, default: null },
    eligibilityGender: { type: String, default: null, trim: true },
    eligibilityCaste: { type: String, default: null, trim: true },
    eligibilityIncomeMax: { type: Number, default: null },
    eligibilityResidence: { type: String, default: null, trim: true },
    eligibilityState: { type: String, default: null, trim: true },
    eligibilityDisability: { type: Boolean, default: null },
    eligibilityBpl: { type: Boolean, default: null },

    // Signals derived from the actual free-text eligibility/benefit columns.
    signalFlags: { type: [String], default: [] },

    applicationType: {
      type: String,
      enum: ["ONLINE", "OFFLINE", "UNKNOWN"],
      default: "UNKNOWN",
    },
    applicationUrl: { type: String, default: null, trim: true },
    applicationNote: { type: String, default: null, trim: true },
    hasOnlineApply: { type: Boolean, default: false },
    mySchemeUrl: { type: String, default: null, trim: true },

    urlTrustStatus: { type: String, default: null, trim: true },
    urlVerificationNote: { type: String, default: null, trim: true },
    verificationEvidence: { type: String, default: null, trim: true },
    lastWebReview: { type: String, default: null, trim: true },
    searchCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

schemeSchema.index({ schemeCategory: 1, state: 1 });
schemeSchema.index({ categoryTags: 1 });
schemeSchema.index({ beneficiaryTags: 1 });
schemeSchema.index({ signalFlags: 1 });
schemeSchema.index({ searchCount: -1 });
schemeSchema.index({ eligibilityAgeMin: 1, eligibilityAgeMax: 1 });
schemeSchema.index({ eligibilityGender: 1 });
schemeSchema.index({ eligibilityCaste: 1 });
schemeSchema.index({ eligibilityIncomeMax: 1 });

export default mongoose.model("Scheme", schemeSchema);
