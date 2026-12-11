import assert from "node:assert/strict";
import test from "node:test";
import {
  isCustomerProfileComplete,
  shouldPromptForProfileCompletion,
} from "../src/utils/profileCompletion.js";

test("new incomplete customers are prompted only when authenticated", () => {
  const newCustomer = {
    _id: "customer-1",
    role: "customer",
    name: "Aurelia Example",
    email: "aurelia@example.test",
    profileCompletionRequired: true,
  };

  assert.equal(isCustomerProfileComplete(newCustomer), false);
  assert.equal(shouldPromptForProfileCompletion(newCustomer, true, false), true);
  assert.equal(shouldPromptForProfileCompletion(newCustomer, false, false), false);
  assert.equal(shouldPromptForProfileCompletion({ ...newCustomer, role: "admin" }, true, false), false);
});

test("legacy complete accounts and completed profiles are not prompted again", () => {
  const legacyCustomer = { role: "customer", name: "Legacy Customer", email: "legacy@example.test" };
  const completedCustomer = { role: "customer", profileCompletedAt: "2026-11-01T00:00:00.000Z" };

  assert.equal(isCustomerProfileComplete(legacyCustomer), true);
  assert.equal(shouldPromptForProfileCompletion(legacyCustomer, true, false), false);
  assert.equal(isCustomerProfileComplete(completedCustomer), true);
  assert.equal(shouldPromptForProfileCompletion(completedCustomer, true, false), false);
});

test("skipping suppresses the prompt for the rest of the current session", () => {
  const incompleteCustomer = { role: "customer", profileCompletionRequired: true };

  assert.equal(shouldPromptForProfileCompletion(incompleteCustomer, true, false), true);
  assert.equal(shouldPromptForProfileCompletion(incompleteCustomer, true, true), false);
});
