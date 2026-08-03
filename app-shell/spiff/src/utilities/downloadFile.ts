import axios, { AxiosResponse } from "axios"
import { saveAs } from "file-saver"

const filenameFromResponse = (response: AxiosResponse) => {
  return response.headers["content-disposition"]
    .split("filename=")[1]
    .split(";")[0]
    .replaceAll('"', "")
}

export const downloadFile = (
  url: Maybe<string>,
  filename?: string,
  params: { [key: string]: any } = {},
) => {
  if (!url) return Promise.reject()

  return axios.get(url, { params, responseType: "blob" }).then((response) => {
    saveAs(response.data, filename || filenameFromResponse(response))
    return response
  })
}
