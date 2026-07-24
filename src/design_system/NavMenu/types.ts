export type SubMenuOption = {
  isActive: RegExp
  label: string
  to: string
}

export type NavOption = {
  icon: React.ReactNode
  label: string
  subMenu?: SubMenuOption[]
  to?: string
}
