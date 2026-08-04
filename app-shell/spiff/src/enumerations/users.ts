import { TFunction } from "react-i18next"
import { UserRole } from "types"
import { DefaultRoleUuidMap } from "utilities/permiso/const"

/**
 * The order is from most permissive to least.
 *
 * This should match the list defined in spiff_rb:
 *   app/models/user/role_hierarchy.rb
 */
// TODO: deprecated in favor of user.roleName graphql field
export const RoleHierarchy = [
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
]

export const getLabelForDefaultRoleUuid = (roleUuid: Maybe<string>, t: TFunction<"userRoles">) => {
  switch (roleUuid) {
    case DefaultRoleUuidMap.COMPANY_ADMIN:
      return t("Admin")
    case DefaultRoleUuidMap.DEACTIVATED:
      return t("Deactivated")
    case DefaultRoleUuidMap.EDITING_MANAGER:
      return t("Editing Manager")
    case DefaultRoleUuidMap.FINANCE:
      return t("Finance")
    case DefaultRoleUuidMap.IT_SUPPORT:
      return t("IT Support")
    case DefaultRoleUuidMap.MANAGER:
      return t("Manager")
    case DefaultRoleUuidMap.REPRESENTATIVE:
      return t("Representative")
    case DefaultRoleUuidMap.SPIFF_ALL_ACCESS:
      return t("SPIFF_ALL_ACCESS")
    case DefaultRoleUuidMap.SPIFF_SUPPORT:
      return t("SPIFF_SUPPORT")
    default:
      return t("Unknown")
  }
}
