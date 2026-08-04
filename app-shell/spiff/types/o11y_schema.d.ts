declare module "o11y_schema/spiff_shared" {
  import { Schema } from "o11y/interfaces"
  import { appPayloadSchema } from "o11y_schema/spiff_shared"

  const appPayloadSchema: Schema
  const pagePayloadSchema: Schema
  const customActionCountSchema: Schema
  const customActionDetailSchema: Schema
  const customActionPolicySchema: Schema
  const customActionQuerySchema: Schema
  const featureFlagSchema: Schema
}

declare module "o11y_schema/spiff_analytics" {
  import { Schema } from "o11y/interfaces"

  const basicEventSchema: Schema
  const designerMessageEventSchema: Schema
  const designerPasteEventSchema: Schema
}

declare module "o11y_schema/sf_o11ySample" {
  const userPayloadSchema: Schema
}

declare module "o11y_schema/sf_instrumentation" {
  const basicPageSchema: Schema
}

declare module "o11y_schema/sf_pdp" {
  import { Schema } from "o11y/interfaces"

  const pdpEventSchema: Schema
}
