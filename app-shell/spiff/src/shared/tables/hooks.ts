import { useEffect } from "react"
import { useDispatch } from "react-redux"
import { initializeTable, removeAllSelectedRows, selectRows } from "src/redux/table/tableActions"

export const useInitTable = ({ preselectedRows }) => {
  const dispatch = useDispatch()

  useEffect(() => {
    dispatch(initializeTable())

    return () => {
      dispatch(removeAllSelectedRows())
    }
  }, [dispatch])

  useEffect(() => {
    if (preselectedRows) {
      dispatch(selectRows(preselectedRows))
    }
  }, [dispatch, preselectedRows])
}
