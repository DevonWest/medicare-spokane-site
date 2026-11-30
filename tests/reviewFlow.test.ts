import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReviewPage from "../app/review/page";
import ReviewRatingPage from "../app/review/rating/page";
import {
  getPrivateFeedbackPath,
  GOOGLE_REVIEW_URL,
  validateReviewFeedbackInput,
} from "../lib/reviewFlow";
import {
  getActiveLicensedTeamMembers,
  getActiveReviewableTeamMembers,
  getHomepageTeamPreviewMembers,
  getTeamMemberInitials,
  getTeamMemberLastName,
  getTeamMemberSlug,
} from "../lib/team";

test("office and agent invitations both offer Google and private feedback before asking for a rating", async () => {
  const office = renderToStaticMarkup(createElement(ReviewPage));
  const agentPage = await ReviewRatingPage({ searchParams: Promise.resolve({ agent: "kristi-wright" }) });
  const agent = renderToStaticMarkup(agentPage);

  assert.ok(office.includes(`href="${GOOGLE_REVIEW_URL}"`));
  assert.ok(office.includes('href="/review/feedback"'));
  assert.ok(agent.includes(`href="${GOOGLE_REVIEW_URL}"`));
  assert.ok(agent.includes('href="/review/feedback?agent=kristi-wright"'));
  assert.doesNotMatch(office + agent, /[?&]rating=/);
});

test("private feedback is available for the office and individual agents without a prior rating", () => {
  assert.equal(getPrivateFeedbackPath(), "/review/feedback");
  assert.equal(getPrivateFeedbackPath("Kristi Wright"), "/review/feedback?agent=kristi-wright");
});

test("reviewable team members include the active agents and exclude retired or non-reviewable staff", () => {
  const names = getActiveReviewableTeamMembers().map((member) => member.name);

  assert.deepEqual(names, [
    "Lynn Wold",
    "Aimee Heath",
    "Craig Lenhart",
    "Meg Shumaker",
    "Rose Records",
    "Sheryl Manchester",
    "Devon West",
    "Denise Chan",
    "Kristi Wright",
    "Cathy Franklin",
  ]);
  assert.ok(!names.includes("Karen Speerstra"));
  assert.ok(!names.includes("Karen Christensen"));
  assert.ok(!names.includes("Anna Parker"));
  assert.ok(!names.includes("Val Trca"));
  assert.equal(getTeamMemberSlug("Kristi Wright"), "kristi-wright");
});

test("homepage team preview includes all active licensed agents in neutral alphabetical order", () => {
  const members = getActiveLicensedTeamMembers();
  const names = members.map((member) => member.name);

  assert.deepEqual(names, [
    "Denise Chan",
    "Cathy Franklin",
    "Aimee Heath",
    "Craig Lenhart",
    "Sheryl Manchester",
    "Rose Records",
    "Meg Shumaker",
    "Devon West",
    "Lynn Wold",
    "Kristi Wright",
  ]);
  assert.ok(
    members.every(
      (member) => member.active && !member.retired && member.title.includes("Licensed Insurance Agent"),
    ),
  );
});

test("homepage team preview keeps all active licensed agents visible and places Devon West and Denise Chan last", () => {
  const previewMembers = getHomepageTeamPreviewMembers();
  const previewNames = previewMembers.map((member) => member.name);

  assert.deepEqual(previewNames, [
    "Cathy Franklin",
    "Aimee Heath",
    "Craig Lenhart",
    "Sheryl Manchester",
    "Rose Records",
    "Meg Shumaker",
    "Lynn Wold",
    "Kristi Wright",
    "Devon West",
    "Denise Chan",
  ]);
  assert.deepEqual(
    [...previewNames].sort(),
    [...getActiveLicensedTeamMembers().map((member) => member.name)].sort(),
  );
});

test("team last-name helper handles suffixes, hyphenated names, and single-word names", () => {
  assert.equal(getTeamMemberLastName("John Doe Jr."), "Doe");
  assert.equal(getTeamMemberLastName("Jane Doe Sr."), "Doe");
  assert.equal(getTeamMemberLastName("John Doe II"), "Doe");
  assert.equal(getTeamMemberLastName("John Doe III"), "Doe");
  assert.equal(getTeamMemberLastName("Mary Smith-Jones"), "Smith-Jones");
  assert.equal(getTeamMemberLastName("Cher"), "Cher");
});

test("team initials helper ignores extra spaces", () => {
  assert.equal(getTeamMemberInitials("  Denise   Chan "), "DC");
});

test("review feedback validation accepts rating 5 for private feedback", () => {
  const validation = validateReviewFeedbackInput({
    fullName: "Jane Doe",
    email: "jane@example.com",
    rating: 5,
    message: "Needs follow-up.",
    sourcePath: "/review/feedback",
  });

  assert.equal(validation.ok, true);
});
