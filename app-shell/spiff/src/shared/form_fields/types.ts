export type SelectOption = {
  label: string
  value: any
}

export type SelectOptionGroup<TOption extends SelectOption = SelectOption> = {
  label: string
  options: TOption[]
}
