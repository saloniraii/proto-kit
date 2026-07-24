/* eslint-disable-next-line import/no-extraneous-dependencies */
import { screen, fireEvent } from "@testing-library/react"

export const modifyInput = (value: string) => {
  fireEvent.change(screen.getByRole("combobox"), { target: { value } })
  fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter", code: "Enter", charCode: 13 })
}
