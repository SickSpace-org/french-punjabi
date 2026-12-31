/** The two one-on-one program offers (retired). Their rows stay in the database for history. */
export function isOneOnOneOfferKey(key: string): boolean {
  return key === "one_on_one_testing" || key === "personalised_one_on_one";
}
