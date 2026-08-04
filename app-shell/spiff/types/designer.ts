import { TabularQueryCache } from "@app/designer/features/tabular_query/cache/TabularQueryCache"
import { BBType } from "enumerations/designer"
import { FormulaTreeHelper } from "shared/formula_tree/formulaTreeHelper"
import { Comment } from "types"
import {
  ConnectorField,
  CustomField,
  Datasheet,
  FieldAssignment,
  Folder,
  LookupTable,
  PayoutRule,
  Plan,
  RangeTable,
  Scope,
  Variable,
  LookupRow,
  RangeRow,
  Mapping,
  Relation,
  DataFormatEnum,
  QuotaType,
  Worksheet,
} from "types/graphql.generated"
import { AST, ASTResult, SpiffFunction } from "utilities/formula/types"

declare global {
  interface Window {
    designer: {
      env: DesignerEnv
      goLive: { actions: any; store: any }
      parse: (inputText: string, contextId?: ID) => ASTResult
      tabularQuery: {
        cache: TabularQueryCache
      }
    }
  }
}

export type { AST, ASTMetadata } from "utilities/formula/types"

// Designer ENV ---------------------------------------------------------------------------

export type PersistedDesignerObject =
  | ConnectorField
  | CustomField
  | Datasheet
  | FieldAssignment
  | Folder
  | LookupTable
  | Mapping
  | PayoutRuleWithMappingId
  | Plan
  | QuotaType
  | RangeTable
  | Relation
  | Scope
  | Variable
  | Worksheet

/**
 * Building Block in Designer
 * A "building block" is considered to be anything that can be found in formula ASTs
 */
export type BB =
  | ConnectorField
  | CustomField
  | Datasheet
  | JoinedField
  | LookupRow
  | LookupTable
  | NormalizedField
  | PayoutRuleWithMappingId
  | Plan
  | QuotaType
  | RangeRow
  | RangeTable
  | Relationship
  | Scope
  | SystemField
  | Variable
  | Worksheet

/**
 * Get the BB type from the __typename
 * @example
 * type T = BBFromTypename<"ConnectorField"> // T = ConnectorField
 */
export type BBFromTypename<Typename, B = BB> = B extends { __typename: infer V }
  ? V extends Typename
    ? B
    : never
  : never

export type BBWithAST = PayoutRuleWithMappingId | Scope | Variable | JoinedField
export type FieldWithAST = PayoutRule | Scope | Variable | ConnectorField | TableRow

export type Field = ConnectorField | CustomField | Variable | JoinedField
export type Table = LookupTable | RangeTable | QuotaType
export type TableRow = LookupRow | RangeRow
export type TableRowASTs = { [field: string]: AST | undefined | null }

export type PrefixRelationship = Pick<Relation, "name" | "relatesFromId" | "relatesToId" | "id"> & {
  __typename: "PrefixRelationship"
}

export type Relationship = Relation | PrefixRelationship

export type SystemRelationship = {
  __typename: "SystemRelationship"
  alias?: string
  relatesFrom: undefined
  relatesTo: string
}

export type NormalizedField = {
  __typename: "NormalizedField"
  appliesTo: string
  dataFormat: DataFormatEnum
  id: string
  label: string
  mappingId?: string
  mappingLabel?: string
  name: string
}

export type SystemField = {
  __typename: "SystemField"
  alias?: string
  appliesTo: string
  dataFormat: DataFormatEnum
  deprecated?: boolean
  id: string
  label: string
  mappingId?: string
  mappingLabel?: string
  name: string
  tableId: string
  tableLabel: string
}

export type RelationshipPath = {
  id: ID
  mappingId: ID
  name: string
}[]

export type JoinableField = (ConnectorField | Omit<Variable, "relationshipPath">) & {
  relationshipPath: RelationshipPath
}

export type JoinedField = Variable & {
  relationshipPath: ID[]
  sourceField: ConnectorField | Variable
  type: "JoinedFieldVariable"
}

export type SummaryField = Variable & {
  parentFieldId: ID
  parentFieldType: string
  type: "SummaryFieldVariable"
}

export type PayoutRuleWithMappingId = PayoutRule & { mappingId?: string }

export type Sheet = Worksheet | Datasheet

export type CalculatedField = Variable & { mappingId: ID }
export type AccumulatedVariable = RequiredBy<
  Variable,
  "filter" | "filterAst" | "scopeSort" | "scopeSortAsts"
>
export type ObjectField = Omit<CalculatedField, "worksheet" | "datasheet"> | ConnectorField
export type WorksheetField = RequiredBy<Variable, "worksheet">
export type DatasheetField = CalculatedField | ConnectorField
export type LocalSheetField = WorksheetField | SummaryField

export type BBsByType = {
  [BBType.CONNECTOR_FIELD]: ConnectorField[]
  [BBType.CUSTOM_FIELD]: CustomField[]
  [BBType.DATASHEET]: Datasheet[]
  [BBType.LOOKUP_TABLE]: LookupTable[]
  [BBType.NORMALIZED_FIELD]: NormalizedField[]
  [BBType.PAYOUT_RULE]: PayoutRuleWithMappingId[]
  [BBType.PLAN]: Plan[]
  [BBType.QUOTA_TYPE]: QuotaType[]
  [BBType.RANGE_TABLE]: RangeTable[]
  [BBType.SCOPE]: Scope[]
  [BBType.WORKSHEET]: Worksheet[]
  [BBType.SYSTEM_FIELD]: SystemField[]
  [BBType.VARIABLE]: Variable[]
}

export type DatasheetFieldAssignmentsDict = Record<
  FieldAssignment["id"],
  Record<BB["id"], FieldAssignment | undefined> | undefined
>

export type DesignerEnv = {
  bbs: BB[]
  bbsById: Record<BB["id"], BB>
  bbsByName: Map<string, BB[]>
  bbsByType: BBsByType
  buildTime?: number
  /** Only caches the AST fields */
  cachedBBsById: Record<BB["id"], BB>
  datasheetFieldAssignmentsById: DatasheetFieldAssignmentsDict
  fieldAssignments: FieldAssignment[]
  findBB: <T extends BB>(id?: Maybe<ID>) => T | undefined
  findBBsByName: <T extends BB["__typename"]>(
    name: Maybe<string>,
    ...typenames: T[]
  ) => BBFromTypename<T>[]
  findFieldAssignment: (id?: Maybe<ID>) => FieldAssignment | undefined
  findFolder: (id?: Maybe<ID>) => Folder | undefined
  findMapping: (id?: Maybe<ID>) => Mapping | undefined
  findRelationship: (id?: Maybe<ID>) => Relation | undefined
  folders: Folder[]
  isInitialized: boolean
  isPayoutAmountField: (id?: Maybe<ID>) => boolean | undefined
  mappings: Mapping[]
  mappingsById: Record<Mapping["id"], Mapping>
  payoutAmountFields: Map<ID, Set<PayoutRule["id"]>>
  relations: (Relation | PrefixRelationship)[]
  tree: FormulaTreeHelper
}

// FORMULA --------------------------------------------------------------------------

export type BBSuggestion<T extends BB, P = string> = {
  context?: Mapping | Sheet
  item: T
  path?: P
  type: T["__typename"]
}

export type FieldSuggestion =
  | BBSuggestion<ConnectorField>
  | BBSuggestion<CustomField>
  | BBSuggestion<Datasheet>
  | BBSuggestion<DatasheetField>
  | BBSuggestion<JoinedField>
  | BBSuggestion<JoinableField, never>
  | BBSuggestion<LookupTable>
  | BBSuggestion<NormalizedField>
  | BBSuggestion<PayoutRuleWithMappingId>
  | BBSuggestion<RangeTable>
  | BBSuggestion<Scope>
  | BBSuggestion<SystemField>
  | BBSuggestion<Variable>
  | BBSuggestion<Worksheet>

export type FunctionSuggestion = {
  context?: never
  item: SpiffFunction & { argListIndex?: number; argListLength: number }
  path?: never
  type: "Function"
}

export type RelationSuggestion =
  | {
      // no chaining before system objects
      context?: never
      item: SystemRelationship & { name: string }
      path?: never
      type: SystemRelationship["__typename"]
    }
  | {
      context?: { id: ID; name: string }
      item: { name: string }
      path: string
      type: "Relationship" // TODO make this "Relation"
    }

export type Suggestion = FieldSuggestion | FunctionSuggestion | RelationSuggestion

export type VersionHistory = {
  __typename: string
  activatedAt: Date
  activatedBy: {
    id: string
    name: string
  } | null
  buildingBlock?: {
    downloadUrl?: string
    formula?: string
    name: string | undefined
  }
  comments: Comment[]
  commentsCount: number
  id: string
  impersonator: {
    id: string
    name: string
  }
  tableRows?: {
    id: string
    sourceRow: {
      row: VersionHistoryTableRow
    }
  }[]
}

export type VersionHistoryTableRow = {
  additionalColumns?: { [key: string]: string | number }
  lookupValue?: string | number
  lowerBound?: string | number
  name?: string
  upperBound?: string | number
}

// DESIGNER PANELS

export enum RightPanelTab {
  FUNCTION_LIBRARY = "FUNCTION_LIBRARY",
  LOGIC_RECIPES = "LOGIC_RECIPES",
  RELATIONSHIPS = "RELATIONSHIPS",
  SETTINGS = "SETTINGS",
  VERSIONS = "VERSIONS",
}

/* eslint-disable camelcase */
export type GoLiveResult = {
  amount: string
  calculated_at: string
  company_id: number
  created_at: string
  currency_code: string
  error_message: string | null
  errored_at: string | null
  id: ID
  is_frozen: boolean
  last_calculation_duration: null | number
  line_id: ID
  name: string
  plan_id: ID
  started_calculation_at: null | string
  statement_period_id: ID
  updated_at: string
  user_id: ID
}
/* eslint-enable camelcase */
