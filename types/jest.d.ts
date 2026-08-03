interface CustomMatchers<R> {
  /**
   * @description
   * Allows you to check whether an element is selected from the user's perspective.
   *
   * Matches if the element is a form control and the `selected` attribute is specified on this element or the
   * element has the `aria-selected` attribute.
   * @example
   * <option
   *   data-testid="option"
   *   selected="true"
   * >
   *   option
   * </option>
   *
   * expect(getByTestId('option')).toBeSelected()
   */
  toBeSelected(): R
}

declare global {
  namespace jest {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface Matchers<R = void, T = {}> extends CustomMatchers<R> {}
  }
}
export {}
