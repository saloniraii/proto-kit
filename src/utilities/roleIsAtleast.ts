import { RoleHierarchy } from "enumerations/users"
import { User, UserRole } from "types"

// ----------------------------------------------------------------------------------
/** @deprecated Never use this outside of policies.ts */

export const roleIsAtleast = (
  userOrRole: Maybe<Pick<User, "role"> | UserRole>,
  benchmarkRole: UserRole,
): boolean => {
  const roleToTest = userOrRole && typeof userOrRole === "object" ? userOrRole.role : userOrRole

  if (!roleToTest) return false

  const roleIndex = RoleHierarchy.indexOf(roleToTest)
  return roleIndex !== -1 && roleIndex <= RoleHierarchy.indexOf(benchmarkRole)
}
