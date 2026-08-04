import React, { HTMLAttributes, ReactNode } from "react"
import fuzzysearch from "fuzzysearch"
import { SearchInput, SearchInputProps } from "shared/search/SearchInput"
import styles from "./StorybookSvgLibrary.module.scss"

/**
 * Components for building a searchable library of related components. E.g. Icons
 * @module
 */

type StorybookSvgGridProps = {
  children: ReactNode
} & HTMLAttributes<HTMLDivElement>

export const Container = ({ children, ...rest }: StorybookSvgGridProps) => {
  return (
    <div className={styles.container} {...rest}>
      {children}
    </div>
  )
}

export const Search = (props: Omit<SearchInputProps, "collapsible">) => (
  <SearchInput className={styles.search} collapsible={false} {...props} />
)

type CategoriesProps = HTMLAttributes<HTMLDListElement>

export const Categories = ({ children, ...rest }: CategoriesProps) => (
  <dl className={styles.categories} {...rest}>
    {children}
  </dl>
)

type CategoryProps = {
  /** The category name */
  label: string
} & HTMLAttributes<HTMLElement>

export const Category = ({ children, label, ...rest }: CategoryProps) => {
  return (
    <>
      <dd className={styles.label}>{label}</dd>
      <dt className={styles.items} {...rest}>
        {children}
      </dt>
    </>
  )
}

/** Fuzzy filter the items */
export const filter = <T extends [path: string, ...rest: any[]]>(items: T[], searchTerm: string) =>
  items.filter(([path]) => fuzzysearch(searchTerm.toLowerCase(), path.toLowerCase()))
