import React from "react"
import { Formats } from "enumerations/externalFields"
import { formatEffectiveDate } from "utilities/effectiveDateUtilities"
import { EditableValue } from "./EditableValue"

type EffectiveDateEditableValueProps = {
  confirmModal?: any
  date?: string | null
  maxDate?: string | null
  minDate?: string | null
  onPersistChange: (val: Maybe<string>) => Promise<any>
}

export const EffectiveDateEditableValue = ({
  date,
  minDate,
  maxDate,
  onPersistChange,
  confirmModal,
}: EffectiveDateEditableValueProps) => (
  <EditableValue
    confirmModal={confirmModal}
    format={Formats.DATE}
    label={formatEffectiveDate(date)}
    maxDate={maxDate}
    minDate={minDate}
    onPersistChange={onPersistChange}
    value={date}
  />
)
