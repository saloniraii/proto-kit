import React from "react"
import { ToastOptions } from "react-toastify"
import DownloadIcon from "shared/icons/basic/download.svg?react"
import { makeToast } from "shared/toasts/makeToast"
import { useTranslation } from "src/i18n"
import { downloadFile } from "utilities/downloadFile"
import { Toolbar } from "./Toolbar"

type ExportButtonProps = {
  filename?: string
  searchTerm?: string
  url: string
}

export const ExportButton = ({ filename = "export.csv", searchTerm, url }: ExportButtonProps) => {
  const { t: tCommon } = useTranslation("common")

  const params = {
    by_fuzzy_search: searchTerm,
  }

  const toastOptions: ToastOptions = {
    autoClose: 2500,
    closeButton: true,
    position: "bottom-right",
  }

  const preparingToast = () => {
    return makeToast(
      {
        message: tCommon("We are preparing your download"),
        theme: "dark",
        type: "success",
        size: "medium",
      },
      toastOptions,
    )
  }

  return (
    <Toolbar.IconButton
      icon={DownloadIcon}
      label={tCommon("Export")}
      onClick={() => {
        preparingToast()
        downloadFile(url, filename, params).catch(async (error) => {
          if (error.response) {
            const data = JSON.parse(await new Response(error.response.data).text())
            const message = data.errors.request[0]
            makeToast({ message, theme: "dark" }, toastOptions)
          } else {
            makeToast({ message: tCommon("An error occurred"), theme: "dark" }, toastOptions)
          }
        })
      }}
      tip={tCommon("Export")}
    />
  )
}
