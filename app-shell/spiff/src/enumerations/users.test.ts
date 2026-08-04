import { UserRole } from "types/graphql.generated"
import { DefaultRoleUuidMap } from "utilities/permiso/const"
import { getLabelForDefaultRoleUuid, RoleHierarchy } from "./users"

describe("RoleHierarchy", () => {
  test("should have the correct role hierarchy order", () => {
    expect(RoleHierarchy).toEqual([
      UserRole.SpiffAllAccess,
      UserRole.SpiffSupport,
      UserRole.CompanyAdmin,
      UserRole.Finance,
      UserRole.EditingManager,
      UserRole.Manager,
      UserRole.Representative,
      UserRole.Deactivated,
      UserRole.ItSupport,
      UserRole.CustomRole,
    ])
  })
})

describe("getLabelForDefaultRoleUuid", () => {
  const mockT = jest.fn((key) => key)

  beforeEach(() => {
    mockT.mockClear()
    // Default implementation returns the same string
    mockT.mockImplementation((key) => key)
  })

  test("returns 'Admin' for COMPANY_ADMIN UUID", () => {
    expect(getLabelForDefaultRoleUuid(DefaultRoleUuidMap.COMPANY_ADMIN, mockT)).toBe("Admin")
    expect(mockT).toHaveBeenCalledWith("Admin")
  })

  test("returns 'Deactivated' for DEACTIVATED UUID", () => {
    expect(getLabelForDefaultRoleUuid(DefaultRoleUuidMap.DEACTIVATED, mockT)).toBe("Deactivated")
    expect(mockT).toHaveBeenCalledWith("Deactivated")
  })

  test("returns 'Editing Manager' for EDITING_MANAGER UUID", () => {
    expect(getLabelForDefaultRoleUuid(DefaultRoleUuidMap.EDITING_MANAGER, mockT)).toBe(
      "Editing Manager",
    )
    expect(mockT).toHaveBeenCalledWith("Editing Manager")
  })

  test("returns 'Finance' for FINANCE UUID", () => {
    expect(getLabelForDefaultRoleUuid(DefaultRoleUuidMap.FINANCE, mockT)).toBe("Finance")
    expect(mockT).toHaveBeenCalledWith("Finance")
  })

  test("returns 'IT Support' for IT_SUPPORT UUID", () => {
    expect(getLabelForDefaultRoleUuid(DefaultRoleUuidMap.IT_SUPPORT, mockT)).toBe("IT Support")
    expect(mockT).toHaveBeenCalledWith("IT Support")
  })

  test("returns 'Manager' for MANAGER UUID", () => {
    expect(getLabelForDefaultRoleUuid(DefaultRoleUuidMap.MANAGER, mockT)).toBe("Manager")
    expect(mockT).toHaveBeenCalledWith("Manager")
  })

  test("returns 'Representative' for REPRESENTATIVE UUID", () => {
    expect(getLabelForDefaultRoleUuid(DefaultRoleUuidMap.REPRESENTATIVE, mockT)).toBe(
      "Representative",
    )
    expect(mockT).toHaveBeenCalledWith("Representative")
  })

  test("returns 'SPIFF_ALL_ACCESS' for SPIFF_ALL_ACCESS UUID", () => {
    expect(getLabelForDefaultRoleUuid(DefaultRoleUuidMap.SPIFF_ALL_ACCESS, mockT)).toBe(
      "SPIFF_ALL_ACCESS",
    )
    expect(mockT).toHaveBeenCalledWith("SPIFF_ALL_ACCESS")
  })

  test("returns 'SPIFF_SUPPORT' for SPIFF_SUPPORT UUID", () => {
    expect(getLabelForDefaultRoleUuid(DefaultRoleUuidMap.SPIFF_SUPPORT, mockT)).toBe(
      "SPIFF_SUPPORT",
    )
    expect(mockT).toHaveBeenCalledWith("SPIFF_SUPPORT")
  })

  test("returns 'Unknown' for unknown UUID", () => {
    expect(getLabelForDefaultRoleUuid("unknown-uuid", mockT)).toBe("Unknown")
    expect(mockT).toHaveBeenCalledWith("Unknown")
  })

  test("handles undefined values", () => {
    expect(getLabelForDefaultRoleUuid(undefined, mockT)).toBe("Unknown")
    expect(mockT).toHaveBeenCalledWith("Unknown")
  })
})
