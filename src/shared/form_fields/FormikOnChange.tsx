import { useEffect, useRef } from "react"
import { useFormikContext } from "formik"

type FormikOnChangeProps = {
  onChange: (values: any) => any
}

export const FormikOnChange = ({ onChange }: FormikOnChangeProps) => {
  const { values } = useFormikContext()

  const isInitialMount = useRef(true)

  useEffect(() => {
    if (isInitialMount.current) {
      // https://reactjs.org/docs/hooks-faq.html#can-i-run-an-effect-only-on-updates
      isInitialMount.current = false
    } else {
      onChange(values)
    }
  }, [values])

  return null
}
