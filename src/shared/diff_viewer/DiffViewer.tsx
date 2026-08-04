import React from "react"
import ReactDiffViewer, { DiffMethod } from "react-diff-viewer-continued"
import { grey300, grey050, surf100, surf300 } from "styles/variables"

type DiffViewerProps = {
  diffStyles?: "name" | "syntax"
  previousValue: string | undefined
  updatedValue: string | undefined
}

const nameStyles = {
  variables: {
    light: {
      addedBackground: surf100,
      removedBackground: grey050,
      wordAddedBackground: surf100,
      wordRemovedBackground: grey050,
    },
  },
  wordDiff: { padding: 0 },
  diffAdded: { paddingLeft: "16px" },
  diffRemoved: { paddingLeft: "16px" },
  marker: { display: "none" },
}

const syntaxStyles = {
  variables: {
    light: {
      addedBackground: surf100,
      removedBackground: grey050,
      wordAddedBackground: surf300,
      wordRemovedBackground: grey300,
    },
  },
  line: {
    padding: "10px 2px",
    "&:hover": {
      background: "#a26ea1",
    },
  },
  diffRemoved: { paddingRight: "8px" },
  marker: { display: "none" },
  wordRemoved: { textDecoration: "line-through" },
}

const DiffViewer = ({ previousValue, updatedValue, diffStyles = "syntax" }: DiffViewerProps) => {
  return (
    <ReactDiffViewer
      compareMethod={DiffMethod.WORDS}
      hideLineNumbers
      newValue={updatedValue}
      oldValue={previousValue}
      splitView
      styles={diffStyles === "name" ? nameStyles : syntaxStyles}
    />
  )
}

// eslint-disable-next-line import/no-default-export -- This component is lazy loaded.
export default DiffViewer
