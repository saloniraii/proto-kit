import { renderHook } from "@testing-library/react-hooks"
import { designerEnv } from "@app/designer/__mocks__/designerEnvMock"
import { getBBType, useGetReadableBBType } from "@app/designer/helpers"
import { BBType } from "enumerations/designer"

describe("readableBBType", () => {
  it("humanizes building block types enums", () => {
    const { result } = renderHook(() => useGetReadableBBType())
    expect(result.current(BBType.VARIABLE)).toBe("Calculated Field")
  })
})

describe("getBBType", () => {
  const { findBB } = designerEnv
  it("returns the correct bbType for each bb type", () => {
    expect(getBBType(findBB("ConnectorField--account-Id"))).toEqual("CONNECTOR_FIELD")
    expect(getBBType(findBB("CustomField--rep-Name"))).toEqual("CUSTOM_FIELD")
    expect(getBBType(findBB("LookupTable--VariableAmount"))).toEqual("LOOKUP_TABLE")
    expect(getBBType(findBB("PayoutRule--Bonus"))).toEqual("PAYOUT_RULE")
    expect(getBBType(findBB("Plan--StandardPlan"))).toEqual("PLAN")
    expect(getBBType(findBB("RangeTable--Rates"))).toEqual("RANGE_TABLE")
    expect(getBBType(findBB("Scope--ClosedByRepThisPeriod"))).toEqual("SCOPE")
    expect(getBBType(findBB("Variable--deal-MRR"))).toEqual("VARIABLE")
  })

  it("returns null when passed an undefined or null argument", () => {
    expect(getBBType(null)).toEqual(null)
    expect(getBBType(undefined)).toEqual(null)
  })
})
