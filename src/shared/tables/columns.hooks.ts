import { useMemo } from "react"
import { Column } from "react-table"
import { useTranslation } from "src/i18n"
import { UsersEditTableUser } from "./UsersEditTable"
import * as columnsV2 from "./columns/columns"

export const useDefaultUserEditTableColumns = (): Column<UsersEditTableUser>[] => {
  const { t: tCommon } = useTranslation("common")
  const { t: tUserRoles } = useTranslation("userRoles")

  const columns: Column<UsersEditTableUser>[] = useMemo(
    () => [
      columnsV2.userNameColumn({ t: tCommon }),
      columnsV2.emailColumn({ t: tCommon }),
      columnsV2.roleColumn({ t: tUserRoles }),
      columnsV2.effectiveDateColumn({ id: "effectiveAsOf", t: tCommon }),
      columnsV2.effectiveDateColumn({ id: "effectiveUntil", t: tCommon }),
    ],
    [tCommon, tUserRoles],
  )

  return columns
}

export const useDefaultEditTeamLeadsColumns = (): Column<UsersEditTableUser>[] => {
  const { t: tCommon } = useTranslation("common")
  const { t: tUserRoles } = useTranslation("userRoles")

  return useMemo(
    () => [
      columnsV2.userNameColumn({ t: tCommon }),
      columnsV2.emailColumn({ t: tCommon }),
      columnsV2.roleColumn({ t: tUserRoles }),
    ],
    [tCommon, tUserRoles],
  )
}
