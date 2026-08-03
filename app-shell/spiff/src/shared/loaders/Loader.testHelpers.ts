/* eslint-disable import/no-extraneous-dependencies */
import { screen } from "@testing-library/react"

export const expectLoader = () => {
  expect(screen.getByTestId("loader-spinner")).toBeInTheDocument()
}
