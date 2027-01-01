import type { Lead } from "./api";

export const opportunityTypes = ["job_posting", "service_requirement", "other"];

// Older records have no eligibility flag. Mirror discovery's checks on each
// field separately so a negation cannot carry over into another field.
const exceptions = /\b(?:(?:no|not|without|not hiring|not seeking|not looking for) (?:a |any )?(?:contractors?|contracts?|freelancers?|tenders?|rfps?)|smart contracts?|contract management|contract testing|(?:general|building|construction|roofing) contractors? (?:seeking|looking|needs?))\b/g;
const excluded = /\b(?:tender(?:s|ing)?|(?:sub\s*)?contract(?:s|ing|ors?|ual)?|freelanc(?:e|ers?|ing)|rfps?|rfqs?|ifts?|itbs?|ifbs?|requests? for (?:proposals?|quotes?|quotations?|bids?)|(?:invitation|call) (?:to|for) (?:bids?|tenders?)|(?:submit|soliciting|inviting) (?:a |your )?bids?)\b/;

export function isExcluded(lead: Lead) {
  if (!opportunityTypes.includes(lead.opportunity_type)) return true;
  return [lead.requirement, lead.job_title ?? "", lead.service_category].some(field => {
    const words = field.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ");
    return excluded.test(words.replace(exceptions, " "));
  });
}

export function canApprove(lead: Lead) {
  return lead.status === "pending" && !!lead.email && !isExcluded(lead);
}
