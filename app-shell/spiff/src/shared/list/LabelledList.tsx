import React from "react"

type itemType = { label: string; value: string }
type LabelledListType = { items: itemType[] }

// TODO: use this component in the Obligation Details and Payment blocks
export const LabelledList = ({ items }: LabelledListType) => (
  <table className="labelled-list">
    <tbody>
      {items.map((item) => (
        <tr key={item.label}>
          <td className="label">{item.label}</td>
          <td className="value">{item.value}</td>
        </tr>
      ))}
    </tbody>
  </table>
)
