export const PROFILE_COMPLETION_OPEN_EVENT = "aureve:open-profile-completion";

export const openProfileCompletion = () => {
  window.dispatchEvent(new Event(PROFILE_COMPLETION_OPEN_EVENT));
};

export const isCustomerProfileComplete = (user) => Boolean(
  user?.profileCompletedAt || (user?.profileCompletionRequired !== true && user?.name?.trim() && user?.email?.trim()),
);

export const shouldPromptForProfileCompletion = (user, hasSessionToken, skippedThisSession) => Boolean(
  user?.role === "customer"
  && hasSessionToken
  && !skippedThisSession
  && !isCustomerProfileComplete(user),
);
