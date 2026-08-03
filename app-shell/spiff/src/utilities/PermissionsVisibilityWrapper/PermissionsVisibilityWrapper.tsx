// Stub PermissionsVisibilityWrapper for proto-kit app-shell.
// Always renders children; policy/flag hooks return "allowed".
import React from "react"
import type { PolicyFn } from "utilities/policies"

export type PermissionsVisibilityWrapperProps = {
  policy?: PolicyFn
  featureFlag?: string
  visible?: boolean
  children: React.ReactNode
  fallback?: React.ReactNode
}

export const checkFeatureFlag = (_flag?: string): boolean => true
export const checkPolicy = (_policy?: PolicyFn, _user?: unknown, _payload?: unknown): boolean => true
export const checkVisible = (visible?: boolean): boolean => visible !== false
export const checkPermission = (): boolean => true

export const PermissionsVisibilityWrapper: React.FC<PermissionsVisibilityWrapperProps> = ({
  visible = true,
  children,
  fallback = null,
}) => {
  return <>{visible ? children : fallback}</>
}

export default PermissionsVisibilityWrapper
