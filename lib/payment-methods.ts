type ConfigurationStatus = "NOT_CONFIGURED" | "PENDING_REVIEW" | "CONFIGURED" | "DISABLED";

export function isPaymentMethodAvailable(input: {
  countryEnabled: boolean;
  methodEnabled: boolean;
  methodStatus: ConfigurationStatus;
  providerStatus: ConfigurationStatus;
}) {
  return input.countryEnabled
    && input.methodEnabled
    && input.methodStatus === "CONFIGURED"
    && input.providerStatus === "CONFIGURED";
}
