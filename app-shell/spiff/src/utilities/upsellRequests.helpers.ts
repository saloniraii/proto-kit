export const getModalValues = ({
  commissionTerminology,
  featureType,
}: {
  commissionTerminology: string
  featureType: string
}) => {
  const defaultValues = {
    upsellMessage: "",
    upsellTitle: "",
  }

  switch (featureType) {
    case "CONNECTORS":
      return {
        upsellMessage: `Spiff pulls data automatically and in real-time from our list of supported CRMs, accounting and payment systems. Reps can see their ${commissionTerminology} as soon as they close deals. Book a demo with us if you would like to learn more about Spiff.`,
        upsellTitle: "Learn more about how\nSpiff syncs data.",
      }
    default:
      return defaultValues
  }
}
